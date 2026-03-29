import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_me';

// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
        
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
                expiresIn: '1d'
            });
            res.json({
                id: user.id,
                email: user.email,
                role: user.role,
                token
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    }
});

router.post('/register', async (req, res) => {
    try {
        const { email, password, role } = req.body;
        
        const [userExists] = await db.select().from(users).where(eq(users.email, email)).limit(1);

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password manually before insertion
        const hashedPassword = await bcrypt.hash(password, 10);

        const [newUser] = await db.insert(users).values({ 
            email, 
            password: hashedPassword, 
            role: role || 'staff' 
        }).returning({
            id: users.id,
            email: users.email,
            role: users.role
        });

        res.status(201).json(newUser);
    } catch (error) {
        console.error('Registration error:', error);
        res.status(400).json({ message: error.message });
    }
});

export default router;
