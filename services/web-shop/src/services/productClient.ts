import { config } from '../config';

export interface ProductOption {
    value: string;
    label: string;
    swatch?: string;
    image?: string;
}

export interface ProductConfigurator {
    colors: ProductOption[];
    graphics: ProductOption[];
    textPlacements: ProductOption[];
    previewText: string;
}

export interface Product {
    id: number;
    name: string;
    slug: string;
    category: string;
    price: number;
    description: string;
    details: string | null;
    sizes: string[];
    image: string;
    featured: boolean;
    configuratorOptions: ProductConfigurator | null;
}

export async function getProducts(search?: string, category?: string): Promise<Product[]> {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);

    const queryString = params.toString();
    const url = `${config.productServiceUrl}/api/products${queryString ? '?' + queryString : ''}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Product service returned ${response.status}`);
    }

    return response.json() as Promise<Product[]>;
}

export async function getProduct(id: string | number): Promise<Product | null> {
    const url = `${config.productServiceUrl}/api/products/${id}`;
    const response = await fetch(url);

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(`Product service returned ${response.status}`);
    }

    return response.json() as Promise<Product>;
}

export async function getCategories(): Promise<string[]> {
    const url = `${config.productServiceUrl}/api/products/categories`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Product service returned ${response.status}`);
    }

    return response.json() as Promise<string[]>;
}
