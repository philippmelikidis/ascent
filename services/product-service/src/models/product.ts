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
    created_at: Date;
}
