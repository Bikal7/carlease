import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/user.model';
import { connectDB } from '../config/database';
import { logger } from '../utils/logger';

const seedUser = async () => {
    try {
        await connectDB();

        const email = 'admin@example.com';
        const password = 'password123';
        const name = 'Admin User';

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            logger.info(`User ${email} already exists.`);
            process.exit(0);
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = new User({
            email,
            password: hashedPassword,
            name,
            phone: '1234567890'
        });

        await user.save();
        logger.info(`User created successfully: ${email} / ${password}`);

        process.exit(0);
    } catch (error) {
        logger.error('Error seeding user:', error);
        process.exit(1);
    }
};

seedUser();
