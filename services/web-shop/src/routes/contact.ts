import { Router } from 'express';
import { getCartCount } from '../services/cartClient';

const router = Router();

router.get('/contact', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;

        res.render('pages/contact', {
            title: 'Contact — ascent',
            cartCount,
            currentPage: 'contact',
            submitted: false,
            errors: {},
            values: {},
        });
    } catch (err) {
        next(err);
    }
});

router.post('/contact', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;

        const { name, email, subject, message } = req.body;
        const errors: Record<string, string> = {};

        if (!name || !name.trim()) {
            errors.name = 'Name is required';
        }

        if (!email || !email.trim()) {
            errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.email = 'Please enter a valid email address';
        }

        if (!message || !message.trim()) {
            errors.message = 'Message is required';
        }

        if (Object.keys(errors).length > 0) {
            res.render('pages/contact', {
                title: 'Contact — ascent',
                cartCount,
                currentPage: 'contact',
                submitted: false,
                errors,
                values: { name, email, subject, message },
            });
            return;
        }

        // In a production system this would send an email or store the inquiry.
        // For this project, we simply confirm receipt.
        console.log(`Contact inquiry from ${name} <${email}>: ${subject || '(no subject)'}`);

        res.render('pages/contact', {
            title: 'Contact — ascent',
            cartCount,
            currentPage: 'contact',
            submitted: true,
            errors: {},
            values: {},
        });
    } catch (err) {
        next(err);
    }
});

export default router;
