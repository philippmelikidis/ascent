import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config';
import cartRoutes from './routes/cart';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('short'));

// Health check
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'cart-service',
        instance: config.instanceId,
        timestamp: new Date().toISOString(),
    });
});

// Cart routes
app.use('/api/cart', cartRoutes);

app.listen(config.port, () => {
    console.log(`[${config.instanceId}] Cart service running on port ${config.port}`);
});
