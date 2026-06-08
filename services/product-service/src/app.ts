import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config';
import { getPool, initDatabase } from './database';
import { seedProducts } from './seed';
import productRoutes from './routes/products';
import { RowDataPacket } from 'mysql2';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('short'));

// Health check
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'product-service',
        instance: config.instanceId,
        timestamp: new Date().toISOString(),
    });
});

// Product routes
app.use('/api/products', productRoutes);

// Start server
async function start() {
    try {
        await initDatabase();

        // Auto-seed if the products table is empty (use advisory lock to prevent race between instances)
        const pool = getPool();
        const conn = await pool.getConnection();
        try {
            const [lockResult] = await conn.execute<RowDataPacket[]>('SELECT GET_LOCK("ascent_seed", 10) AS acquired');
            if (Number(lockResult[0]?.acquired) === 1) {
                // Always synchronise the catalogue with the seed file (idempotent
                // upsert + prune), so product changes take effect on restart
                // without needing to wipe the MySQL volume.
                console.log(`[${config.instanceId}] Synchronising product catalogue...`);
                await seedProducts();
                await conn.execute('SELECT RELEASE_LOCK("ascent_seed")');
            }
        } finally {
            conn.release();
        }

        app.listen(config.port, () => {
            console.log(`[${config.instanceId}] Product service running on port ${config.port}`);
        });
    } catch (err) {
        console.error(`[${config.instanceId}] Failed to start:`, err);
        process.exit(1);
    }
}

start();
