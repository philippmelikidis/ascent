import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import expressLayouts from 'express-ejs-layouts';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import { ensureBucketSeeded, waitForMinio } from './services/storage';

import mediaRoutes from './routes/media';
import homeRoutes from './routes/home';
import shopRoutes from './routes/shop';
import productRoutes from './routes/product';
import cartRoutes from './routes/cart';
import aboutRoutes from './routes/about';
import contactRoutes from './routes/contact';
import impressionsRoutes from './routes/impressions';
import communityRoutes from './routes/community';
import checkoutRoutes from './routes/checkout';
import aiDesignerRoutes from './routes/aiDesigner';

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('short'));

// Image assets are served from MinIO. This must be registered BEFORE the
// static middleware so MinIO is the primary source; static acts as a fallback.
app.use(mediaRoutes);

// Static files (CSS, JS, and image fallback)
app.use(express.static(path.join(__dirname, '../public')));

// Health check
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'web-shop',
        timestamp: new Date().toISOString(),
    });
});

// Routes
app.use(homeRoutes);
app.use(shopRoutes);
app.use(productRoutes);
app.use(cartRoutes);
app.use(checkoutRoutes);
app.use(aboutRoutes);
app.use(impressionsRoutes);
app.use(communityRoutes);
app.use(aiDesignerRoutes);
app.use(contactRoutes);

// 404
app.use((req, res) => {
    res.status(404).render('pages/error', {
        title: 'Not Found — ascent',
        message: 'Page not found.',
        cartCount: 0,
        currentPage: '',
    });
});

// Error handler
app.use(errorHandler);

async function start() {
    // Initialise MinIO object storage. The app still starts if MinIO is
    // temporarily unavailable — the /images route falls back to bundled assets.
    try {
        await waitForMinio();
        await ensureBucketSeeded(path.join(__dirname, '../public/images'));
    } catch (err) {
        console.error('[web-shop] MinIO initialisation failed, falling back to local images:', err);
    }

    app.listen(config.port, () => {
        console.log(`[web-shop] Server running on port ${config.port}`);
    });
}

start();
