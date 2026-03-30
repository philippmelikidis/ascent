import { Router } from 'express';
import { getCartCount } from '../services/cartClient';
import { communityDesigns } from '../data/editorial';

const router = Router();

router.get('/community', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;

        res.render('pages/community', {
            title: 'Community — ascent',
            designs: communityDesigns,
            cartCount,
            currentPage: 'community',
        });
    } catch (err) {
        next(err);
    }
});

export default router;
