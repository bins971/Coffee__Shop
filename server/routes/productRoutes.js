import express from 'express';
import { db } from '../db/index.js';
import { products } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

// GET all products
router.get('/', async (req, res) => {
    try {
        const allProducts = await db.select().from(products);
        res.json(allProducts);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: error.message });
    }
});

// GET single product
router.get('/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const [product] = await db.select()
            .from(products)
            .where(eq(products.id, productId))
            .limit(1);
            
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ message: error.message });
    }
});

export default router;
