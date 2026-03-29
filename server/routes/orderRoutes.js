import express from 'express';
import { db } from '../db/index.js';
import { orders, products } from '../db/schema.js';
import { eq, sql, desc, and, inArray } from 'drizzle-orm';

const router = express.Router();

// CREATE Order with Stock Validation & Decrement
router.post('/', async (req, res) => {
    try {
        const { customerName, customerEmail, items, totalAmount, isPos } = req.body;
        
        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const result = await db.transaction(async (tx) => {
            // 1. Validate Stock first
            for (const item of items) {
                const [product] = await tx.select()
                    .from(products)
                    .where(eq(products.id, item.productId))
                    .limit(1);

                if (!product) {
                    throw new Error(`Product ${item.name} not found.`);
                }

                if (!product.isActive || product.stock < item.quantity) {
                    throw new Error(`Insufficient stock for ${item.name}. Available: ${product.stock}`);
                }
            }

            // 2. Decrement Stock
            for (const item of items) {
                await tx.update(products)
                    .set({ stock: sql`${products.stock} - ${item.quantity}` })
                    .where(eq(products.id, item.productId));
            }

            const orderStatus = isPos === true ? 'completed' : 'pending';

            const [newOrder] = await tx.insert(orders).values({
                customerName,
                customerEmail,
                items,
                totalAmount,
                status: orderStatus
            }).returning();

            return newOrder;
        });

        res.status(201).json(result);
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
        const status = req.query.status;

        const skip = (page - 1) * limit;
        
        let whereClause = undefined;
        if (status) {
            if (status.includes(',')) {
                whereClause = inArray(orders.status, status.split(','));
            } else {
                whereClause = eq(orders.status, status);
            }
        }

        const [countResult] = await db.select({ count: sql`count(*)` }).from(orders).where(whereClause);
        const totalOrders = parseInt(countResult.count);

        const allOrders = await db.select()
            .from(orders)
            .where(whereClause)
            .orderBy(desc(orders.createdAt))
            .limit(limit)
            .offset(skip);

        res.json({
            orders: allOrders,
            totalPages: Math.ceil(totalOrders / limit),
            currentPage: page,
            totalOrders
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: error.message });
    }
});

// PATCH Order Status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const orderId = parseInt(req.params.id);
        
        if (!['pending', 'completed', 'cancelled'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const [updatedOrder] = await db.update(orders)
            .set({ status })
            .where(eq(orders.id, orderId))
            .returning();

        if (!updatedOrder) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET Analytics Stats
router.get('/admin/stats', async (req, res) => {
    try {
        // Total Sales (Completed only)
        const [totalSales] = await db.select({
            total: sql`sum(${orders.totalAmount})`,
            count: sql`count(*)`
        })
        .from(orders)
        .where(eq(orders.status, 'completed'));

        // Sales by Day (Last 7 days)
        const salesByDayResult = await db.select({
            date: sql`to_char(${orders.createdAt}, 'YYYY-MM-DD')`,
            amount: sql`sum(${orders.totalAmount})`
        })
        .from(orders)
        .where(eq(orders.status, 'completed'))
        .groupBy(sql`to_char(${orders.createdAt}, 'YYYY-MM-DD')`)
        .orderBy(sql`to_char(${orders.createdAt}, 'YYYY-MM-DD')`)
        .limit(7);

        // Low Stock Alerts
        const lowStockProducts = await db.select()
            .from(products)
            .where(and(sql`${products.stock} < 10`, eq(products.isActive, true)));

        res.json({
            summary: {
                total: parseInt(totalSales?.total || 0),
                count: parseInt(totalSales?.count || 0)
            },
            chartData: salesByDayResult.map(day => ({ date: day.date, amount: parseInt(day.amount) })),
            lowStock: lowStockProducts
        });
    } catch (error) {
        console.error('Analytics stats error:', error);
        res.status(500).json({ message: error.message });
    }
});

// GET Order by ID
router.get('/:id', async (req, res) => {
    try {
        const orderId = parseInt(req.params.id);
        const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
        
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
