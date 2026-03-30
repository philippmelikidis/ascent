import { Router, Request, Response } from 'express';
import { getPool } from '../database';
import { RowDataPacket } from 'mysql2';
import { ProductConfigurator } from '../models/product';

const router = Router();

function parseJsonField<T>(value: unknown, fallback: T): T {
    if (typeof value === 'string') {
        return JSON.parse(value) as T;
    }

    if (value === null || typeof value === 'undefined') {
        return fallback;
    }

    return value as T;
}

function mapProduct(row: RowDataPacket) {
    const { configurator_options, ...product } = row;

    return {
        ...product,
        sizes: parseJsonField<string[]>(row.sizes, []),
        configuratorOptions: parseJsonField<ProductConfigurator | null>(configurator_options, null),
    };
}

// GET /api/products — list products with optional search and category filter
router.get('/', async (req: Request, res: Response) => {
    try {
        const db = getPool();
        const { search, category } = req.query;

        let query = 'SELECT * FROM products';
        const params: string[] = [];
        const conditions: string[] = [];

        if (typeof search === 'string' && search.trim()) {
            conditions.push('(name LIKE ? OR description LIKE ?)');
            params.push(`%${search.trim()}%`, `%${search.trim()}%`);
        }

        if (typeof category === 'string' && category.trim()) {
            conditions.push('category = ?');
            params.push(category.trim());
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY featured DESC, name ASC';

        const [rows] = await db.execute<RowDataPacket[]>(query, params);

        const products = rows.map(mapProduct);

        res.json(products);
    } catch (err) {
        console.error('Error fetching products:', err);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// GET /api/products/categories — list distinct categories
router.get('/categories', async (_req: Request, res: Response) => {
    try {
        const db = getPool();
        const [rows] = await db.execute<RowDataPacket[]>(
            'SELECT DISTINCT category FROM products ORDER BY category ASC'
        );
        const categories = rows.map(row => row.category);
        res.json(categories);
    } catch (err) {
        console.error('Error fetching categories:', err);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// GET /api/products/:id — single product by ID
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const db = getPool();
        const [rows] = await db.execute<RowDataPacket[]>(
            'SELECT * FROM products WHERE id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }

        const product = mapProduct(rows[0]);

        res.json(product);
    } catch (err) {
        console.error('Error fetching product:', err);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

export default router;
