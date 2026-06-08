import { createClient, RedisClientType } from 'redis';
import { config } from './config';

let client: RedisClientType | null = null;
let connecting: Promise<RedisClientType> | null = null;

/**
 * Returns a lazily-initialised, shared Redis connection.
 *
 * The Shopping Cart Microservice keeps no state of its own: every cart is
 * persisted in Redis under the key `cart:<sessionId>`. This keeps the service
 * stateless so it can be scaled horizontally behind a load balancer (any
 * instance can serve any request).
 */
export async function getRedis(): Promise<RedisClientType> {
    if (client && client.isReady) {
        return client;
    }
    if (connecting) {
        return connecting;
    }

    connecting = (async () => {
        const c: RedisClientType = createClient({
            url: config.redis.url,
            socket: {
                reconnectStrategy: (retries: number) => Math.min(retries * 100, 3000),
            },
        });

        c.on('error', (err: Error) => {
            console.error(`[${config.instanceId}] Redis error:`, err.message);
        });
        c.on('reconnecting', () => {
            console.warn(`[${config.instanceId}] Reconnecting to Redis...`);
        });

        await c.connect();
        client = c;
        console.log(`[${config.instanceId}] Connected to Redis at ${config.redis.url}`);
        return c;
    })();

    try {
        return await connecting;
    } finally {
        connecting = null;
    }
}

/**
 * Waits for Redis to become available before the service starts accepting
 * traffic. Retries with backoff so the container can start in parallel with
 * the Redis container under docker compose.
 */
export async function waitForRedis(maxAttempts = 30): Promise<void> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const c = await getRedis();
            await c.ping();
            return;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            console.warn(
                `[${config.instanceId}] Redis not ready (attempt ${attempt}/${maxAttempts}): ${message}`
            );
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
    throw new Error('Could not connect to Redis after multiple attempts');
}
