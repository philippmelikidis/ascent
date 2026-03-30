import { Router } from 'express';
import { getProduct, Product, ProductOption } from '../services/productClient';
import { addToCart, CartItemConfiguration, getCartCount } from '../services/cartClient';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

function pickOption(options: ProductOption[], value: unknown): ProductOption {
    const selected = typeof value === 'string'
        ? options.find(option => option.value === value)
        : undefined;

    return selected || options[0];
}

function buildConfiguration(product: Product, body: Record<string, unknown>): CartItemConfiguration | null {
    if (!product.configuratorOptions) {
        return null;
    }

    return {
        color: pickOption(product.configuratorOptions.colors, body.color),
        graphic: pickOption(product.configuratorOptions.graphics, body.graphic),
        textPlacement: pickOption(product.configuratorOptions.textPlacements, body.textPlacement),
        previewText: product.configuratorOptions.previewText,
    };
}

// GET /product/:id — product detail page
router.get('/product/:id', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;
        const product = await getProduct(req.params.id);

        if (!product) {
            res.status(404).render('pages/error', {
                title: 'Not Found — ascent',
                message: 'Product not found.',
                cartCount,
                currentPage: '',
            });
            return;
        }

        res.render('pages/product', {
            title: `${product.name} — ascent`,
            product,
            cartCount,
            currentPage: 'shop',
        });
    } catch (err) {
        next(err);
    }
});

// POST /product/:id/add-to-cart — add product to cart
router.post('/product/:id/add-to-cart', async (req, res, next) => {
    try {
        let sessionId = req.cookies?.sessionId;

        if (!sessionId) {
            sessionId = uuidv4();
            res.cookie('sessionId', sessionId, {
                httpOnly: true,
                maxAge: 7 * 24 * 60 * 60 * 1000,
                sameSite: 'lax',
            });
        }

        const product = await getProduct(req.params.id);

        if (!product) {
            res.redirect('/shop');
            return;
        }

        const { size, quantity } = req.body;
        const configuration = buildConfiguration(product, req.body);

        await addToCart(sessionId, {
            productId: product.id,
            name: product.name,
            price: product.price,
            size: size || product.sizes[0],
            quantity: parseInt(quantity, 10) || 1,
            image: product.image,
            configuration,
        });

        res.redirect('/cart');
    } catch (err) {
        next(err);
    }
});

export default router;
