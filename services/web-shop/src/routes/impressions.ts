import { Router } from 'express';
import { getCartCount } from '../services/cartClient';
import { impressionImages, impressionVideos } from '../data/editorial';

const router = Router();

router.get('/impressions', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;

        res.render('pages/impressions', {
            title: 'Impressions — ascent',
            images: impressionImages,
            videos: impressionVideos,
            cartCount,
            currentPage: 'impressions',
        });
    } catch (err) {
        next(err);
    }
});

export default router;
