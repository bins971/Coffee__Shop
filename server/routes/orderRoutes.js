import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const router = express.Router();

// CREATE Order with Stock Validation & Decrement
router.post('/', async (req, res) => {
    try {
        const { customerName, customerEmail, items, totalAmount, isPos } = req.body;
        console.log('Incoming Order Request:', { customerName, customerEmail, itemsCount: items?.length, totalAmount, isPos });
        console.log('First Item Customizations:', JSON.stringify(items[0]?.customizations, null, 2));

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // 1. Validate Stock first
        for (const item of items) {
            console.log('Validating Stock for Product ID:', item.productId);
            const product = await Product.findOne({ id: Number(item.productId) });

            if (!product) {
                console.log('Product not found for ID:', item.productId);
                return res.status(400).json({ message: `Product ${item.name} not found.` });
            }

            if (!product.isActive || product.stock < item.quantity) {
                console.log('Insufficient stock or inactive:', product.name, 'Stock:', product.stock);
                return res.status(400).json({
                    message: `Insufficient stock for ${item.name}. Available: ${product.stock}`
                });
            }
        }

        // 2. Decrement Stock
        for (const item of items) {
            await Product.findOneAndUpdate(
                { id: Number(item.productId) },
                { $inc: { stock: -item.quantity } }
            );
        }

        const orderStatus = isPos === true ? 'completed' : 'pending';
        console.log('Assigning Status:', orderStatus, 'based on isPos:', isPos);

        const newOrder = new Order({
            customerName,
            customerEmail,
            items,
            totalAmount,
            status: orderStatus
        });

        const savedOrder = await newOrder.save();
        console.log('Order Saved Successfully:', savedOrder._id);
        res.status(201).json(savedOrder);
    } catch (error) {
        console.error('Order Route Error:', error.message);
        res.status(400).json({ message: error.message });
    }
});

// GET All Orders with Pagination & Filtering
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const status = req.query.status; // 'pending', 'completed', 'cancelled' or comma separated

        const query = {};
        if (status) {
            if (status.includes(',')) {
                query.status = { $in: status.split(',') };
            } else {
                query.status = status;
            }
        }

        const skip = (page - 1) * limit;

        const totalOrders = await Order.countDocuments(query);
        const orders = await Order.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            orders,
            totalPages: Math.ceil(totalOrders / limit),
            currentPage: page,
            totalOrders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH Order Status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        if (!['pending', 'completed', 'cancelled'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET Analytics Stats
router.get('/admin/stats', async (req, res) => {
    try {
        const totalSales = await Order.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
        ]);

        const salesByDay = await Order.aggregate([
            { $match: { status: 'completed' } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    amount: { $sum: "$totalAmount" }
                }
            },
            { $sort: { _id: 1 } },
            { $limit: 7 }
        ]);

        // Low Stock Alerts
        const lowStockProducts = await Product.find({ stock: { $lt: 10 }, isActive: true });

        res.json({
            summary: totalSales[0] || { total: 0, count: 0 },
            chartData: salesByDay.map(day => ({ date: day._id, amount: day.amount })),
            lowStock: lowStockProducts
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET Order by ID
router.get('/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
