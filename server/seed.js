import 'dotenv/config';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import User from './models/User.js';

const products = [
    {
        id: 1,
        name: "Obsidian Roast",
        description: "Dark, smoky, and intense. Notes of dark chocolate and tobacco.",
        price: 4.50,
        category: "hot",
        image: "https://images.unsplash.com/photo-1551065975-d6b42b684534?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: 2,
        name: "Golden Sunrise",
        description: "Light roast with vibrant citrus and floral notes.",
        price: 4.00,
        category: "hot",
        image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: 3,
        name: "Velvet Latte",
        description: "Smooth espresso with steamed oat milk and vanilla bean.",
        price: 5.50,
        category: "hot",
        image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: 4,
        name: "Cold Brew Tonic",
        description: "Refreshing cold brew with premium tonic and orange peel.",
        price: 5.00,
        category: "iced",
        image: "https://images.unsplash.com/photo-1517701604599-bb29b5c5090c?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: 5,
        name: "Iced Caramel Macchiato",
        description: "Espresso, milk, vanilla syrup and caramel drizzle over ice.",
        price: 6.00,
        category: "iced",
        image: "https://images.unsplash.com/photo-1461023058943-48dbadd955fa?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: 6,
        name: "Matcha Latte",
        description: "Premium ceremonial grade matcha with steamed milk.",
        price: 5.50,
        category: "hot",
        image: "https://images.unsplash.com/photo-1515823664-df4e50ddc6f4?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: 7,
        name: "Almond Croissant",
        description: "Flaky pastry filled with sweet almond paste.",
        price: 3.75,
        category: "food",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: 8,
        name: "Avocado Toast",
        description: "Sourdough toast with smashed avocado, chili flakes, and lime.",
        price: 8.50,
        category: "food",
        image: "https://images.unsplash.com/photo-1588137372308-15f75323a4dd?auto=format&fit=crop&q=80&w=600"
    }
];

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aurum')
    .then(async () => {
        console.log('Connected to MongoDB');

        // Clear existing products
        await Product.deleteMany({});
        console.log('Cleared existing products');

        // Insert new products
        await Product.insertMany(products);
        console.log('Seeded products successfully');

        // Seed Admin User
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@aurum.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        await User.deleteMany({ email: adminEmail });
        await User.create({
            email: adminEmail,
            password: adminPassword,
            role: 'admin'
        });
        console.log(`Seeded Admin User: ${adminEmail}`);

        // Seed Staff User
        const staffEmail = process.env.STAFF_EMAIL || 'staff@aurum.com';
        const staffPassword = process.env.STAFF_PASSWORD || 'staff123';
        await User.deleteMany({ email: staffEmail });
        await User.create({
            email: staffEmail,
            password: staffPassword,
            role: 'staff'
        });
        console.log(`Seeded Staff User: ${staffEmail}`);

        mongoose.connection.close();
    })
    .catch((err) => {
        console.error('Error seeding database:', err);
        mongoose.connection.close();
    });
