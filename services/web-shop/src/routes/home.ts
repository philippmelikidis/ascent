import { Router } from 'express';
import { getProducts } from '../services/productClient';
import { getCartCount } from '../services/cartClient';

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;
        const products = await getProducts();
        const featured = products.filter(p => p.featured).slice(0, 4);
        const careHighlights = products.filter(p => p.category === 'care').slice(0, 3);
        const customizable = products.filter(p => p.configuratorOptions).slice(0, 2);

        res.render('pages/home', {
            title: 'ascent — contemporary fashion studio',
            featured,
            careHighlights,
            customizable,
            cartCount,
            currentPage: 'home',
        });
    } catch (err) {
        next(err);
    }
});

export default router;
