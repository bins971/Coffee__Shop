import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Order from './models/Order.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coffee_shop';

async function checkOrders() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to DB');

        const latestOrders = await Order.find().sort({ createdAt: -1 }).limit(3);

        if (latestOrders.length === 0) {
            console.log('No orders found.');
        } else {
            latestOrders.forEach((order, i) => {
                console.log(`\nOrder #${i + 1} (${order._id}):`);
                console.log(`Customer: ${order.customerName}`);
                order.items.forEach((item, j) => {
                    console.log(`  Item ${j + 1}: ${item.name}`);
                    console.log(`    Customizations: ${JSON.stringify(item.customizations, null, 2)}`);
                });
            });
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await mongoose.disconnect();
    }
}

checkOrders();
