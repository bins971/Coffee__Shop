import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from './db/index.js';
import { products, users } from './db/schema.js';
import { eq } from 'drizzle-orm';

const productData = [
    // --- HOT COFFEE ---
    {
        name: "Obsidian Dark Roast",
        description: "Intense, smoky, and bold. Notes of dark chocolate and tobacco.",
        price: 4.50,
        category: "hot",
        image: "https://images.unsplash.com/photo-1551065975-d6b42b684534?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Golden Sunrise Blonde",
        description: "Light roast with vibrant citrus and floral notes. Perfect for early mornings.",
        price: 4.25,
        category: "hot",
        image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Velvet Vanilla Latte",
        description: "Smooth espresso with steamed oat milk and Madagascar vanilla bean.",
        price: 5.75,
        category: "hot",
        image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Cerulean Flat White",
        description: "A perfectly balanced ristretto with velvety microfoam.",
        price: 4.95,
        category: "hot",
        image: "https://images.unsplash.com/photo-1594631252845-29fc4586babd?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Honeycomb Cortado",
        description: "Equal parts espresso and warm milk with a touch of local honey.",
        price: 4.50,
        category: "hot",
        image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&q=80&w=600"
    },

    // --- ICED COFFEE & BEVERAGES ---
    {
        name: "Iced Midnight Cold Brew",
        description: "12-hour steeped cold brew over crystal clear ice.",
        price: 5.25,
        category: "iced",
        image: "https://images.unsplash.com/photo-1517701604599-bb29b5c5090c?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Salted Caramel Cold Foam",
        description: "Cold brew topped with a thick layer of salted caramel cream foam.",
        price: 6.50,
        category: "iced",
        image: "https://images.unsplash.com/photo-1461023058943-48dbadd955fa?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Ceremonial Matcha Iced Latte",
        description: "Premium grade matcha whisped with chilled coconut milk.",
        price: 5.95,
        category: "iced",
        image: "https://images.unsplash.com/photo-1515823664-df4e50ddc6f4?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Peach Hibiscus Shaken Tea",
        description: "Floral hibiscus tea shaken with organic peach nectar.",
        price: 4.75,
        category: "iced",
        image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=600"
    },

    // --- PREMIUM FOOD ---
    {
        name: "Artisan Almond Croissant",
        description: "Double-baked buttery pastry filled with sweet almond cream.",
        price: 3.95,
        category: "food",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Truffle Avocado Toast",
        description: "Sourdough, smashed avocado, truffle oil, and poached eggs.",
        price: 12.50,
        category: "food",
        image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Wild Berry Acai Bowl",
        description: "Deep purple acai topped with house-made granola and fresh berries.",
        price: 9.95,
        category: "food",
        image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&q=80&w=600"
    },
    {
        name: "Smoked Salmon Bagel",
        description: "Everything bagel with cream cheese, capers, and dill.",
        price: 11.50,
        category: "food",
        image: "https://images.unsplash.com/photo-151044310522b-477113192078?auto=format&fit=crop&q=80&w=600"
    }
];

async function seed() {
    try {
        console.log('--- Starting Database Seed ---');

        // Clear existing data
        await db.delete(products);
        console.log('✅ Cleared existing products');

        // Insert products
        await db.insert(products).values(productData.map((p, index) => ({
            ...p,
            externalId: index + 1
        })));
        console.log('✅ Seeded products successfully');

        // Seed Admin User
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@aurum.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);

        await db.delete(users).where(eq(users.email, adminEmail));
        await db.insert(users).values({
            email: adminEmail,
            password: hashedAdminPassword,
            role: 'admin'
        });
        console.log(`✅ Seeded Admin User: ${adminEmail}`);

        // Seed Staff User
        const staffEmail = process.env.STAFF_EMAIL || 'staff@aurum.com';
        const staffPassword = process.env.STAFF_PASSWORD || 'staff123';
        const hashedStaffPassword = await bcrypt.hash(staffPassword, 10);

        await db.delete(users).where(eq(users.email, staffEmail));
        await db.insert(users).values({
            email: staffEmail,
            password: hashedStaffPassword,
            role: 'staff'
        });
        console.log(`✅ Seeded Staff User: ${staffEmail}`);

        console.log('--- Seeding Completed Successfully ---');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seed();
