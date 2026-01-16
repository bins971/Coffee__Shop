import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coffee_shop';

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('Connected to DB');
        const products = await Product.find({});
        products.forEach(p => {
            console.log(`Product: ${p.name}, ID: ${p._id}`);
            console.log(`  isActive: ${p.isActive} (Type: ${typeof p.isActive})`);
            console.log(`  stock: ${p.stock} (Type: ${typeof p.stock})`);
        });
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
