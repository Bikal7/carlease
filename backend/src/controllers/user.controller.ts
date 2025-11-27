import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/user.model';
import jwt from 'jsonwebtoken';

// Helper to generate JWT
const generateToken = (id: string) => {
  const secret = process.env.JWT_SECRET || 'your_jwt_secret';
  return jwt.sign({ id }, secret, { expiresIn: '7d' });
};

// Register a new user
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name, phone } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create new user
    const newUser = new User({
      email,
      password: hashedPassword,
      name,
      phone,
    });
    
    const savedUser = await newUser.save();
    
    // Return user data without password
    const { password: _, ...userData } = savedUser.toObject();
    const token = generateToken(savedUser._id);
    
    res.status(201).json({ ...userData, token });
  } catch (error) {
    res.status(500).json({ message: 'Error registering user', error });
  }
};

// Login user
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Return user data without password
    const { password: _, ...userData } = user.toObject();
    
    // In a real app, you would generate a JWT token here
    const token = generateToken(user._id);
    
    res.json({
      ...userData,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error });
  }
};

// Get user profile
export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user profile', error });
  }
};

// Update user profile
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const updates = { ...req.body };
    
    // If password is being updated, hash the new password
    if (updates.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(updates.password, salt);
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: 'Error updating profile', error });
  }
};
