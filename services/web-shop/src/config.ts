export const config = {
    port: parseInt(process.env.PORT || '4000', 10),
    productServiceUrl: process.env.PRODUCT_SERVICE_URL || 'http://localhost:5001',
    cartServiceUrl: process.env.CART_SERVICE_URL || 'http://localhost:6060',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    nodeEnv: process.env.NODE_ENV || 'development',
    minio: {
        endPoint: process.env.MINIO_ENDPOINT || 'localhost',
        port: parseInt(process.env.MINIO_PORT || '9000', 10),
        useSSL: process.env.MINIO_USE_SSL === 'true',
        accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
        secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
        bucket: process.env.MINIO_BUCKET || 'ascent-assets',
    },
};
