import { Router, Request, Response } from 'express';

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

// In-memory cart storage, keyed by session ID
const carts = new Map<string, CartItem[]>();

const router = Router();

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
router.get('/:sessionId', (req: Request, res: Response) => {
    const { sessionId } = req.params;
    const cart = carts.get(sessionId) || [];

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    res.json({
        items: cart,
        itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
        subtotal: Math.round(subtotal * 100) / 100,
    });
});

// POST /api/cart/:sessionId/items — add item to cart
router.post('/:sessionId/items', (req: Request, res: Response) => {
    const { sessionId } = req.params;
    const { productId, name, price, size, quantity, image, configuration } = req.body;
    const parsedProductId = parseInt(String(productId), 10);
    const parsedPrice = Number(price);
    const parsedQuantity = parseInt(String(quantity), 10);

    if (!parsedProductId || !name || Number.isNaN(parsedPrice) || !size || !parsedQuantity) {
        res.status(400).json({ error: 'Missing required fields: productId, name, price, size, quantity' });
        return;
    }

    const cart = carts.get(sessionId) || [];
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

    carts.set(sessionId, cart);

    res.status(201).json({ message: 'Item added', cart });
});

// PUT /api/cart/:sessionId/items/:productId — update quantity
router.put('/:sessionId/items/:productId', (req: Request, res: Response) => {
    const { sessionId, productId } = req.params;
    const { size, quantity, variantKey } = req.body;
    const parsedProductId = parseInt(productId, 10);
    const parsedQuantity = parseInt(String(quantity), 10);

    if (Number.isNaN(parsedQuantity)) {
        res.status(400).json({ error: 'Quantity must be a valid number' });
        return;
    }

    const cart = carts.get(sessionId);

    if (!cart) {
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

    carts.set(sessionId, cart);
    res.json({ message: 'Cart updated', cart });
});

// DELETE /api/cart/:sessionId/items/:productId — remove item
router.delete('/:sessionId/items/:productId', (req: Request, res: Response) => {
    const { sessionId, productId } = req.params;
    const { size, variantKey } = req.query;

    const cart = carts.get(sessionId);

    if (!cart) {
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
    carts.set(sessionId, cart);

    res.json({ message: 'Item removed', cart });
});

// DELETE /api/cart/:sessionId — clear cart after checkout
router.delete('/:sessionId', (req: Request, res: Response) => {
    const { sessionId } = req.params;
    carts.delete(sessionId);
    res.json({ message: 'Cart cleared' });
});

export default router;
