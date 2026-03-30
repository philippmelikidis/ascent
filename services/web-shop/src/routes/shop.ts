import { Router } from 'express';
import { getProducts, getCategories } from '../services/productClient';
import { getCartCount } from '../services/cartClient';

const router = Router();

router.get('/shop', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;

        const search = typeof req.query.search === 'string' ? req.query.search : '';
        const category = typeof req.query.category === 'string' ? req.query.category : '';

        const [products, categories] = await Promise.all([
            getProducts(search || undefined, category || undefined),
            getCategories(),
        ]);

        res.render('pages/shop', {
            title: 'Shop — ascent',
            products,
            categories,
            currentSearch: search,
            currentCategory: category,
            cartCount,
            currentPage: 'shop',
        });
    } catch (err) {
        next(err);
    }
});

export default router;
