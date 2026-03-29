import express from 'express';
import multer from 'multer';
import path from 'path';
import { db } from '../db/index.js';
import { products } from '../db/schema.js';
import { eq, desc, asc } from 'drizzle-orm';

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'server/uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// GET all products with stock
router.get('/', async (req, res) => {
    try {
        const allProducts = await db.select().from(products).orderBy(asc(products.name));
        res.json(allProducts);
    } catch (error) {
        console.error('Error fetching inventory:', error);
        res.status(500).json({ message: error.message });
    }
});

// POST upload image
router.post('/upload', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Return the URL path to access the uploaded image
        // Use environment variable PORT if available
        const PORT = process.env.PORT || 5000;
        const imageUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
        res.json({ imageUrl });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// CREATE new product
router.post('/', async (req, res) => {
    try {
        const { name, description, price, category, image, stock, isActive } = req.body;

        const [newProduct] = await db.insert(products).values({
            name,
            description,
            price: Number(price),
            category,
            image,
            stock: Number(stock),
            isActive: isActive === undefined ? true : isActive
        }).returning();

        res.status(201).json(newProduct);
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(400).json({ message: error.message });
    }
});

// UPDATE product stock/status
router.put('/:id', async (req, res) => {
    try {
        const { stock, isActive } = req.body;
        const productId = parseInt(req.params.id);

        const [updatedProduct] = await db.update(products)
            .set({ 
                stock: stock !== undefined ? Number(stock) : undefined, 
                isActive 
            })
            .where(eq(products.id, productId))
            .returning();

        if (updatedProduct) {
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(400).json({ message: error.message });
    }
});

// DELETE product
router.delete('/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const [deletedProduct] = await db.delete(products)
            .where(eq(products.id, productId))
            .returning();

        if (deletedProduct) {
            res.json({ message: 'Product removed successfully' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ message: error.message });
    }
});

export default router;
