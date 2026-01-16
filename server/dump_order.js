import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Order from './models/Order.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coffee_shop';

async function dumpLatestOrder() {
    try {
        await mongoose.connect(MONGO_URI);
        const order = await Order.findOne({ customerEmail: { $ne: 'pos@aurum.com' } }).sort({ createdAt: -1 });
        if (order) {
            console.log('LATEST CUSTOMER ORDER:');
            console.log(JSON.stringify(order, null, 2));
        } else {
            console.log('No customer orders found.');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

dumpLatestOrder();
