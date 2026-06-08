import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config';
import { getRedis, waitForRedis } from './redis';
import cartRoutes from './routes/cart';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('short'));

// Health check — also reports Redis connectivity
app.get('/health', async (_req, res) => {
    let redisStatus = 'down';
    try {
        const redis = await getRedis();
        await redis.ping();
        redisStatus = 'up';
    } catch {
        redisStatus = 'down';
    }

    res.status(redisStatus === 'up' ? 200 : 503).json({
        status: redisStatus === 'up' ? 'ok' : 'degraded',
        service: 'cart-service',
        instance: config.instanceId,
        redis: redisStatus,
        timestamp: new Date().toISOString(),
    });
});

// Cart routes
app.use('/api/cart', cartRoutes);

async function start() {
    try {
        await waitForRedis();
        app.listen(config.port, () => {
            console.log(`[${config.instanceId}] Cart service running on port ${config.port}`);
        });
    } catch (err) {
        console.error(`[${config.instanceId}] Failed to start:`, err);
        process.exit(1);
    }
}

start();
