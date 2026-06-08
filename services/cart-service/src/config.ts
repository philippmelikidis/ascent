export const config = {
    port: parseInt(process.env.PORT || '6060', 10),
    instanceId: process.env.INSTANCE_ID || 'cart-local',
    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        // Carts expire after this many seconds of inactivity (default: 7 days)
        ttlSeconds: parseInt(process.env.CART_TTL_SECONDS || '604800', 10),
    },
};
