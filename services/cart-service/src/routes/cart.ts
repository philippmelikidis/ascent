import { Router, Request, Response } from 'express';
import { getRedis } from '../redis';
import { config } from '../config';

export interface CartItemConfigurationOption {
    value: string;
    label: string;
    swatch?: string;
}

export interface CartItemConfiguration {
    color: CartItemConfigurationOption;
    graphic: CartItemConfigurationOption;
    textPlacement: CartItemConfigurationOption;
    previewText: string;
}

export interface CartItem {
    productId: number;
    variantKey: string;
    name: string;
    price: number;
    size: string;
    quantity: number;
    image: string;
    configuration?: CartItemConfiguration | null;
}

const router = Router();

const cartKey = (sessionId: string): string => `cart:${sessionId}`;

/** Reads a cart from Redis. Returns an empty array if the key does not exist. */
async function readCart(sessionId: string): Promise<CartItem[]> {
    const redis = await getRedis();
    const raw = await redis.get(cartKey(sessionId));
    if (!raw) {
        return [];
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
        return [];
    }
}

/** Persists a cart to Redis with a sliding TTL, or deletes it when empty. */
async function writeCart(sessionId: string, cart: CartItem[]): Promise<void> {
    const redis = await getRedis();
    if (cart.length === 0) {
        await redis.del(cartKey(sessionId));
        return;
    }
    await redis.set(cartKey(sessionId), JSON.stringify(cart), {
        EX: config.redis.ttlSeconds,
    });
}

function buildVariantKey(
    productId: number,
    size: string,
    configuration?: CartItemConfiguration | null
): string {
    const color = configuration?.color?.value || 'standard';
    const graphic = configuration?.graphic?.value || 'standard';
    const textPlacement = configuration?.textPlacement?.value || 'standard';

    return `${productId}:${size}:${color}:${graphic}:${textPlacement}`;
}

// GET /api/cart/:sessionId — get cart contents
router.get('/:sessionId', async (req: Request, res: Response) => {
    try {
        const { sessionId } = req.params;
        const cart = await readCart(sessionId);

        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        res.json({
            items: cart,
            itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
            subtotal: Math.round(subtotal * 100) / 100,
        });
    } catch (err) {
        console.error('[cart-service] GET cart failed:', err);
        res.status(503).json({ error: 'Cart store unavailable' });
    }
});

// POST /api/cart/:sessionId/items — add item to cart
router.post('/:sessionId/items', async (req: Request, res: Response) => {
    try {
        const { sessionId } = req.params;
        const { productId, name, price, size, quantity, image, configuration } = req.body;
        const parsedProductId = parseInt(String(productId), 10);
        const parsedPrice = Number(price);
        const parsedQuantity = parseInt(String(quantity), 10);

        if (!parsedProductId || !name || Number.isNaN(parsedPrice) || !size || !parsedQuantity) {
            res.status(400).json({ error: 'Missing required fields: productId, name, price, size, quantity' });
            return;
        }

        const cart = await readCart(sessionId);
        const variantKey = buildVariantKey(parsedProductId, size, configuration);

        // Check if the same configured variant already exists in the cart
        const existing = cart.find(item => item.variantKey === variantKey);

        if (existing) {
            existing.quantity += parsedQuantity;
        } else {
            cart.push({
                productId: parsedProductId,
                variantKey,
                name,
                price: parsedPrice,
                size,
                quantity: parsedQuantity,
                image: image || '',
                configuration: configuration || null,
            });
        }

        await writeCart(sessionId, cart);

        res.status(201).json({ message: 'Item added', cart });
    } catch (err) {
        console.error('[cart-service] POST item failed:', err);
        res.status(503).json({ error: 'Cart store unavailable' });
    }
});

// PUT /api/cart/:sessionId/items/:productId — update quantity
router.put('/:sessionId/items/:productId', async (req: Request, res: Response) => {
    try {
        const { sessionId, productId } = req.params;
        const { size, quantity, variantKey } = req.body;
        const parsedProductId = parseInt(productId, 10);
        const parsedQuantity = parseInt(String(quantity), 10);

        if (Number.isNaN(parsedQuantity)) {
            res.status(400).json({ error: 'Quantity must be a valid number' });
            return;
        }

        const cart = await readCart(sessionId);

        if (cart.length === 0) {
            res.status(404).json({ error: 'Cart not found' });
            return;
        }

        const item = variantKey
            ? cart.find(i => i.variantKey === variantKey)
            : cart.find(i => i.productId === parsedProductId && (!size || i.size === size));

        if (!item) {
            res.status(404).json({ error: 'Item not found in cart' });
            return;
        }

        if (parsedQuantity <= 0) {
            // Remove item if quantity is zero or less
            const index = cart.indexOf(item);
            cart.splice(index, 1);
        } else {
            item.quantity = parsedQuantity;
        }

        await writeCart(sessionId, cart);
        res.json({ message: 'Cart updated', cart });
    } catch (err) {
        console.error('[cart-service] PUT item failed:', err);
        res.status(503).json({ error: 'Cart store unavailable' });
    }
});

// DELETE /api/cart/:sessionId/items/:productId — remove item
router.delete('/:sessionId/items/:productId', async (req: Request, res: Response) => {
    try {
        const { sessionId, productId } = req.params;
        const { size, variantKey } = req.query;

        const cart = await readCart(sessionId);

        if (cart.length === 0) {
            res.status(404).json({ error: 'Cart not found' });
            return;
        }

        const index = typeof variantKey === 'string'
            ? cart.findIndex(i => i.variantKey === variantKey)
            : cart.findIndex(i => i.productId === parseInt(productId, 10) && (!size || i.size === size));

        if (index === -1) {
            res.status(404).json({ error: 'Item not found in cart' });
            return;
        }

        cart.splice(index, 1);
        await writeCart(sessionId, cart);

        res.json({ message: 'Item removed', cart });
    } catch (err) {
        console.error('[cart-service] DELETE item failed:', err);
        res.status(503).json({ error: 'Cart store unavailable' });
    }
});

// DELETE /api/cart/:sessionId — clear cart after checkout
router.delete('/:sessionId', async (req: Request, res: Response) => {
    try {
        const { sessionId } = req.params;
        const redis = await getRedis();
        await redis.del(cartKey(sessionId));
        res.json({ message: 'Cart cleared' });
    } catch (err) {
        console.error('[cart-service] DELETE cart failed:', err);
        res.status(503).json({ error: 'Cart store unavailable' });
    }
});

export default router;
