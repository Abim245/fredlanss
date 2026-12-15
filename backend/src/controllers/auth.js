import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { validationResult } from 'express-validator';
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

export const register = async (req, res) => {
    const {name, email, password, role} = req.body;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(409).json({ error: 'Email already exists' });
    }

    const user = new User({ name, email, password, role });
    user.password = await bcrypt.hash(password, 10);
    await user.save();

    const accessToken = jwt.sign({ userId: user._id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '1h' });
    const refreshToken = jwt.sign({ userId: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({ 
        user: { id: user._id, name: user.name, email: user.email, role: user.role }, 
        accessToken 
    });

    if(!user|| !accessToken ){ 
        return res.status(400).json({ error: 'Failed to create user or generate token' });
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (!user || !user.password) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    const accessToken = jwt.sign({ userId: user._id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '1h' });
    const refreshToken = jwt.sign({ userId: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ 
        user: { id: user._id, name: user.name, email: user.email, role: user.role }, 
        accessToken 
    });

}
export const refreshToken = async (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(401).json({ error: 'Refresh token is required' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user || user.refreshToken !== token) {
            return res.status(403).json({ error: 'Invalid refresh token' });
        }

        const accessToken = jwt.sign({ userId: user._id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '1h' });
        const newRefreshToken = jwt.sign({ userId: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

        user.refreshToken = newRefreshToken;
        await user.save();

        res.json({ accessToken, refreshToken: newRefreshToken });
    } catch (err) {
        return res.status(403).json({ error: 'Invalid or expired refresh token' });
    }
};

export const logout = async (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(400).json({ error: 'Refresh token is required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user || user.refreshToken !== token) {
            return res.status(403).json({ error: 'Invalid refresh token' });
        }

        user.refreshToken = null;
        await user.save();

        res.json({ message: 'Logged out successfully' });
    } catch (err) {
        return res.status(403).json({ error: 'Invalid or expired refresh token' });
    }
}


// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PATCH /api/auth/profile
// Only these fields can be changed. Never spread req.body into the update,
// or someone could send { "role": "admin" }.
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, skills, bidRange } = req.body;
  const update = {};

  if (name !== undefined) update.name = String(name).trim();
  if (bio !== undefined) update.bio = String(bio);

  if (skills !== undefined) {
    if (!Array.isArray(skills)) throw new AppError("skills must be an array", 400);
    // lowercase so "React" and "react" match during job matching
    update.skills = [...new Set(skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean))];
  }

  if (bidRange !== undefined) {
    const min = Number(bidRange?.min);
    const max = Number(bidRange?.max);
    if (!Number.isInteger(min) || !Number.isInteger(max) || min <= 0 || max < min) {
      throw new AppError("bidRange needs whole numbers (in kobo) with 0 < min <= max", 400);
    }
    update.bidRange = { min, max };
  }

  const user = await User.findByIdAndUpdate(req.user._id, update, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, user });
});