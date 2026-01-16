import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Order from './models/Order.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coffee_shop';

mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error(err));

const seedOrders = async () => {
    try {
        await Order.deleteMany({}); // Optional: clear existing orders

        const orders = [];
        for (let i = 1; i <= 50; i++) {
            orders.push({
                customerName: `Customer ${i}`,
                customerEmail: `customer${i}@example.com`,
                items: [
                    { productId: 1, name: 'Espresso', quantity: 1, price: 3.5, image: 'url' }
                ],
                totalAmount: 3.5,
                status: i % 2 === 0 ? 'completed' : 'pending',
                createdAt: new Date(Date.now() - i * 1000 * 60 * 60) // Stagger times
            });
        }

        await Order.insertMany(orders);
        console.log('Seeded 50 orders');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedOrders();
