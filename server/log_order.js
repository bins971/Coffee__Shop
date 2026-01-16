import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Order from './models/Order.js';
import fs from 'fs';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coffee_shop';

async function logOrder() {
    try {
        await mongoose.connect(MONGO_URI);
        const order = await Order.findOne({ customerEmail: { $ne: 'pos@aurum.com' } }).sort({ createdAt: -1 });
        if (order) {
            fs.writeFileSync('d:/coffee_shop/server/order_debug.json', JSON.stringify(order, null, 2));
            console.log('Saved to order_debug.json');
        } else {
            console.log('No recent customer orders found.');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

logOrder();
