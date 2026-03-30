import { Router } from 'express';
import { getCart, updateCartItem, removeCartItem } from '../services/cartClient';

const router = Router();

// GET /cart — cart page
router.get('/cart', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;

        if (!sessionId) {
            res.render('pages/cart', {
                title: 'Cart — ascent',
                cart: { items: [], itemCount: 0, subtotal: 0 },
                cartCount: 0,
                currentPage: 'cart',
            });
            return;
        }

        const cart = await getCart(sessionId);

        res.render('pages/cart', {
            title: 'Cart — ascent',
            cart,
            cartCount: cart.itemCount,
            currentPage: 'cart',
        });
    } catch (err) {
        next(err);
    }
});

// POST /cart/update — update item quantity
router.post('/cart/update', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;

        if (!sessionId) {
            res.redirect('/cart');
            return;
        }

        const { productId, size, quantity } = req.body;

        await updateCartItem(
            sessionId,
            parseInt(productId, 10),
            size,
            parseInt(quantity, 10),
            typeof req.body.variantKey === 'string' ? req.body.variantKey : undefined
        );

        res.redirect('/cart');
    } catch (err) {
        next(err);
    }
});

// POST /cart/remove — remove item
router.post('/cart/remove', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;

        if (!sessionId) {
            res.redirect('/cart');
            return;
        }

        const { productId, size, variantKey } = req.body;

        await removeCartItem(
            sessionId,
            parseInt(productId, 10),
            size,
            typeof variantKey === 'string' ? variantKey : undefined
        );

        res.redirect('/cart');
    } catch (err) {
        next(err);
    }
});

export default router;
