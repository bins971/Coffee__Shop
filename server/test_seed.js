import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aurum')
    .then(async () => {
        console.log('STP 1: Connected');
        await User.deleteMany({ email: 'admin@aurum.com' });
        console.log('STP 2: Deleted');
        await User.create({
            email: 'admin@aurum.com',
            password: 'admin123',
            role: 'admin'
        });
        console.log('STP 3: Created');
        mongoose.connection.close();
    })
    .catch(err => {
        console.error('SEED ERROR:', err);
        process.exit(1);
    });
