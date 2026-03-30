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

export interface Cart {
    items: CartItem[];
    itemCount: number;
    subtotal: number;
}

export async function getCart(sessionId: string): Promise<Cart> {
    const url = `${config.cartServiceUrl}/api/cart/${sessionId}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Cart service returned ${response.status}`);
    }

    return response.json() as Promise<Cart>;
}

export async function addToCart(
    sessionId: string,
    item: {
        productId: number;
        name: string;
        price: number;
        size: string;
        quantity: number;
        image: string;
        configuration?: CartItemConfiguration | null;
    }
): Promise<void> {
    const url = `${config.cartServiceUrl}/api/cart/${sessionId}/items`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
    });

    if (!response.ok) {
        throw new Error(`Cart service returned ${response.status}`);
    }
}

export async function updateCartItem(
    sessionId: string,
    productId: number,
    size: string,
    quantity: number,
    variantKey?: string
): Promise<void> {
    const url = `${config.cartServiceUrl}/api/cart/${sessionId}/items/${productId}`;
    const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ size, quantity, variantKey }),
    });

    if (!response.ok) {
        throw new Error(`Cart service returned ${response.status}`);
    }
}

export async function removeCartItem(
    sessionId: string,
    productId: number,
    size: string,
    variantKey?: string
): Promise<void> {
    const params = new URLSearchParams({ size });
    if (variantKey) {
        params.set('variantKey', variantKey);
    }

    const url = `${config.cartServiceUrl}/api/cart/${sessionId}/items/${productId}?${params.toString()}`;
    const response = await fetch(url, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error(`Cart service returned ${response.status}`);
    }
}

export async function clearCart(sessionId: string): Promise<void> {
    const url = `${config.cartServiceUrl}/api/cart/${sessionId}`;
    const response = await fetch(url, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error(`Cart service returned ${response.status}`);
    }
}

export async function getCartCount(sessionId: string): Promise<number> {
    try {
        const cart = await getCart(sessionId);
        return cart.itemCount;
    } catch {
        return 0;
    }
}
