import { Router } from 'express';
import { getCartCount } from '../services/cartClient';

const router = Router();

router.get('/about', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;

        res.render('pages/about', {
            title: 'Studio — ascent',
            cartCount,
            currentPage: 'about',
        });
    } catch (err) {
        next(err);
    }
});

export default router;
