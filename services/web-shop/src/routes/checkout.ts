import { Router } from 'express';
import { Cart, clearCart, getCart, getCartCount } from '../services/cartClient';

const router = Router();

interface CheckoutValues {
    fullName?: string;
    email?: string;
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
}

function emptyCart(): Cart {
    return { items: [], itemCount: 0, subtotal: 0 };
}

function buildOrderNumber(): string {
    const year = new Date().getFullYear();
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return `ASC-${year}-${suffix}`;
}

router.get('/checkout', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cart = sessionId ? await getCart(sessionId) : emptyCart();

        res.render('pages/checkout', {
            title: 'Checkout — ascent',
            cart,
            cartCount: cart.itemCount,
            currentPage: 'checkout',
            submitted: false,
            order: null,
            errors: {},
            values: {} as CheckoutValues,
        });
    } catch (err) {
        next(err);
    }
});

router.post('/checkout', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cart = sessionId ? await getCart(sessionId) : emptyCart();
        const values: CheckoutValues = {
            fullName: req.body.fullName,
            email: req.body.email,
            street: req.body.street,
            city: req.body.city,
            postalCode: req.body.postalCode,
            country: req.body.country,
        };
        const errors: Record<string, string> = {};

        if (cart.itemCount === 0 || !sessionId) {
            res.render('pages/checkout', {
                title: 'Checkout — ascent',
                cart,
                cartCount: cart.itemCount,
                currentPage: 'checkout',
                submitted: false,
                order: null,
                errors,
                values,
            });
            return;
        }

        if (!values.fullName?.trim()) {
            errors.fullName = 'Full name is required';
        }

        if (!values.email?.trim()) {
            errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
            errors.email = 'Enter a valid email address';
        }

        if (!values.street?.trim()) {
            errors.street = 'Street address is required';
        }

        if (!values.city?.trim()) {
            errors.city = 'City is required';
        }

        if (!values.postalCode?.trim()) {
            errors.postalCode = 'Postal code is required';
        }

        if (!values.country?.trim()) {
            errors.country = 'Country is required';
        }

        if (Object.keys(errors).length > 0) {
            res.render('pages/checkout', {
                title: 'Checkout — ascent',
                cart,
                cartCount: cart.itemCount,
                currentPage: 'checkout',
                submitted: false,
                order: null,
                errors,
                values,
            });
            return;
        }

        const order = {
            number: buildOrderNumber(),
            total: cart.subtotal,
            itemCount: cart.itemCount,
            address: values,
        };

        console.log(`Order ${order.number} placed for ${values.fullName} (${cart.itemCount} items)`);
        await clearCart(sessionId);

        res.render('pages/checkout', {
            title: 'Checkout — ascent',
            cart: emptyCart(),
            cartCount: 0,
            currentPage: 'checkout',
            submitted: true,
            order,
            errors: {},
            values: {} as CheckoutValues,
        });
    } catch (err) {
        next(err);
    }
});

export default router;
