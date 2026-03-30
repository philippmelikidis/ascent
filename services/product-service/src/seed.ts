import { getPool, initDatabase } from './database';
import { config } from './config';
import { ProductConfigurator } from './models/product';

interface SeedProduct {
    name: string;
    slug: string;
    category: string;
    price: number;
    description: string;
    details: string;
    sizes: string[];
    image: string;
    featured: boolean;
    configuratorOptions?: ProductConfigurator | null;
}

const products: SeedProduct[] = [
    {
        name: 'Essential Oversized Tee',
        slug: 'essential-oversized-tee',
        category: 'tops',
        price: 68,
        description: 'Relaxed-fit heavyweight cotton tee with dropped shoulders. Cut from 280gsm organic cotton jersey with a clean, boxy silhouette.',
        details: '100% organic cotton, 280gsm. Dropped shoulder. Ribbed crew neck. Made in Portugal.',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        image: '/images/products/oversized-tee.png',
        featured: true,
    },
    {
        name: 'Structured Wool Jacket',
        slug: 'structured-wool-jacket',
        category: 'outerwear',
        price: 345,
        description: 'Tailored single-breasted jacket in pressed wool. Minimal construction with clean lines and a slightly oversized fit.',
        details: '70% wool, 30% polyester. Half-lined. Two-button closure. Side pockets with concealed entry. Dry clean only.',
        sizes: ['S', 'M', 'L', 'XL'],
        image: '/images/products/structured-jacket.png',
        featured: true,
    },
    {
        name: 'Wide-Leg Trousers',
        slug: 'wide-leg-trousers',
        category: 'bottoms',
        price: 165,
        description: 'High-waisted wide-leg trousers in a fluid wool blend. Pressed front crease with a relaxed drape through the leg.',
        details: '65% wool, 35% viscose. High-rise fit. Hook-and-bar closure. Side pockets. Unlined.',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        image: '/images/products/wide-leg-trousers.png',
        featured: true,
    },
    {
        name: 'Boxy Heavyweight Hoodie',
        slug: 'boxy-heavyweight-hoodie',
        category: 'tops',
        price: 128,
        description: 'Heavyweight cotton hoodie with a boxy fit. Minimal branding, kangaroo pocket, and adjustable drawstring hood.',
        details: '100% cotton, 400gsm. Boxy fit. Kangaroo pocket. Adjustable hood. Ribbed cuffs and hem.',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        image: '/images/products/boxy-hoodie.png',
        featured: false,
        configuratorOptions: {
            colors: [
                { value: 'obsidian', label: 'Obsidian', swatch: '#1e1e1e' },
                { value: 'chalk', label: 'Chalk', swatch: '#e8e6df' },
                { value: 'stone', label: 'Stone', swatch: '#b7b0a6' },
                { value: 'forest', label: 'Forest', swatch: '#4a5a4b' },
            ],
            graphics: [
                { value: 'line-grid', label: 'Line Grid' },
                { value: 'monogram', label: 'Monogram' },
                { value: 'atelier-mark', label: 'Atelier Mark' },
                { value: 'none', label: 'No Print' },
            ],
            textPlacements: [
                { value: 'left-chest', label: 'Left chest' },
                { value: 'center-front', label: 'Center front' },
                { value: 'full-back', label: 'Full back' },
            ],
            previewText: 'ASCENT',
        },
    },
    {
        name: 'Technical Shell Vest',
        slug: 'technical-shell-vest',
        category: 'outerwear',
        price: 195,
        description: 'Padded vest in a water-repellent technical fabric. Lightweight insulation with a contemporary, slightly cropped cut.',
        details: 'Shell: 100% recycled nylon. Fill: PrimaLoft\u00AE insulation. Water-repellent coating. Two-way zip. Stand collar.',
        sizes: ['S', 'M', 'L', 'XL'],
        image: '/images/products/technical-vest.png',
        featured: false,
    },
    {
        name: 'Minimal Logo Cap',
        slug: 'minimal-logo-cap',
        category: 'accessories',
        price: 45,
        description: 'Six-panel cap in washed cotton twill. Tonal embroidered logo on the front with an adjustable strap closure.',
        details: '100% cotton twill. Six-panel construction. Adjustable strap. Tonal embroidery.',
        sizes: ['ONE SIZE'],
        image: '/images/products/minimal-cap.png',
        featured: false,
    },
    {
        name: 'Pleated Midi Skirt',
        slug: 'pleated-midi-skirt',
        category: 'bottoms',
        price: 145,
        description: 'Knife-pleated midi skirt in matte crepe. Sits at the natural waist with a concealed side zip. Fluid movement and clean finish.',
        details: '100% polyester crepe. Concealed side zip. Lined. Mid-calf length. Dry clean recommended.',
        sizes: ['XS', 'S', 'M', 'L'],
        image: '/images/products/pleated-skirt.png',
        featured: false,
    },
    {
        name: 'Relaxed Linen Shirt',
        slug: 'relaxed-linen-shirt',
        category: 'tops',
        price: 112,
        description: 'Camp-collar shirt in garment-dyed linen. Relaxed through the body with a straight hem and a soft, washed texture.',
        details: '100% European linen. Camp collar. Mother-of-pearl buttons. Chest pocket. Machine washable.',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        image: '/images/products/relaxed-linen-shirt.png',
        featured: true,
    },
    {
        name: 'Architect Crewneck Pullover',
        slug: 'architect-crewneck-pullover',
        category: 'tops',
        price: 142,
        description: 'Dense brushed-fleece pullover with a softly structured drape. Designed for custom graphic placement with a refined studio finish.',
        details: '420gsm brushed cotton fleece. Relaxed fit. Ribbed trims. Soft brushed interior. Made for custom studio treatments.',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        image: '/images/products/architect-pullover.png',
        featured: true,
        configuratorOptions: {
            colors: [
                { value: 'ink', label: 'Ink', swatch: '#212226' },
                { value: 'bone', label: 'Bone', swatch: '#efece3' },
                { value: 'taupe', label: 'Taupe', swatch: '#978878' },
            ],
            graphics: [
                { value: 'studio-type', label: 'Studio Type' },
                { value: 'contour-lines', label: 'Contour Lines' },
                { value: 'none', label: 'No Print' },
            ],
            textPlacements: [
                { value: 'left-chest', label: 'Left chest' },
                { value: 'center-front', label: 'Center front' },
                { value: 'sleeve', label: 'Sleeve' },
            ],
            previewText: 'ASCENT',
        },
    },
    {
        name: 'Cropped Bomber Jacket',
        slug: 'cropped-bomber-jacket',
        category: 'outerwear',
        price: 265,
        description: 'Cropped bomber in a matte nylon shell. Ribbed knit collar, cuffs, and hem. Minimal design with a clean front zip.',
        details: 'Shell: 100% nylon. Lining: 100% cupro. Ribbed trims. Front zip. Interior pocket.',
        sizes: ['S', 'M', 'L', 'XL'],
        image: '/images/products/cropped-bomber.png',
        featured: false,
    },
    {
        name: 'Knit Turtleneck',
        slug: 'knit-turtleneck',
        category: 'tops',
        price: 155,
        description: 'Fine-gauge merino wool turtleneck with a slim, contemporary fit. Light enough for layering, warm enough on its own.',
        details: '100% extra-fine merino wool. 12-gauge knit. Slim fit. Ribbed cuffs and hem. Hand wash recommended.',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        image: '/images/products/knit-turtleneck.png',
        featured: false,
    },
    {
        name: 'Fabric Revival Spray',
        slug: 'fabric-revival-spray',
        category: 'care',
        price: 24,
        description: 'A fine-mist fabric spray for refreshing outer layers, knitwear, and soft tailoring between wears.',
        details: 'Plant-derived deodorising blend. Cedar and bergamot profile. Suitable for cotton, wool, and technical shells.',
        sizes: ['ONE SIZE'],
        image: '/images/products/fabric-spray.png',
        featured: false,
    },
    {
        name: 'Textile Cleaning Foam',
        slug: 'textile-cleaning-foam',
        category: 'care',
        price: 22,
        description: 'Low-residue foam designed for spot cleaning collars, cuffs, and high-contact areas without soaking the garment.',
        details: 'Water-based foam. Soft-brush compatible. Ideal for cotton jersey, fleece, and performance textiles.',
        sizes: ['ONE SIZE'],
        image: '/images/products/cleaning-foam.png',
        featured: false,
    },
    {
        name: 'Premium Garment Detergent',
        slug: 'premium-garment-detergent',
        category: 'care',
        price: 28,
        description: 'Concentrated detergent for premium wardrobe care, formulated to preserve hand-feel and finish.',
        details: 'Suitable for cotton, wool blends, and delicates. Low-fragrance formula. 32 washes per bottle.',
        sizes: ['ONE SIZE'],
        image: '/images/products/garment-detergent.png',
        featured: true,
    },
    {
        name: 'Metal Lint Remover',
        slug: 'metal-lint-remover',
        category: 'care',
        price: 19,
        description: 'Compact brushed-metal lint remover for restoring coats, knitwear, and tailoring before wear.',
        details: 'Brushed steel housing. Reusable woven edge. Protective storage sleeve included.',
        sizes: ['ONE SIZE'],
        image: '/images/products/lint-remover.png',
        featured: false,
    },
    {
        name: 'Horsehair Clothing Brush',
        slug: 'horsehair-clothing-brush',
        category: 'care',
        price: 34,
        description: 'Soft horsehair brush with a walnut handle for dusting off wool suiting and structured outerwear.',
        details: 'Natural horsehair bristles. Oiled walnut handle. Designed for daily fabric maintenance.',
        sizes: ['ONE SIZE'],
        image: '/images/products/clothing-brush.png',
        featured: false,
    },
];

export async function seedProducts(): Promise<void> {
    const pool = getPool();

    for (const product of products) {
        await pool.execute(
            `INSERT INTO products (
                name,
                slug,
                category,
                price,
                description,
                details,
                sizes,
                image,
                featured,
                configurator_options
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                category = VALUES(category),
                price = VALUES(price),
                description = VALUES(description),
                details = VALUES(details),
                sizes = VALUES(sizes),
                image = VALUES(image),
                featured = VALUES(featured),
                configurator_options = VALUES(configurator_options)`,
            [
                product.name,
                product.slug,
                product.category,
                product.price,
                product.description,
                product.details,
                JSON.stringify(product.sizes),
                product.image,
                product.featured,
                product.configuratorOptions ? JSON.stringify(product.configuratorOptions) : null,
            ]
        );
    }

    console.log(`Seeded ${products.length} products`);
}

// Run as standalone script when executed directly
const isDirectRun = require.main === module;

if (isDirectRun) {
    (async () => {
        await initDatabase();
        await seedProducts();
        const pool = getPool();
        await pool.end();
    })().catch(err => {
        console.error('Seed failed:', err);
        process.exit(1);
    });
}
