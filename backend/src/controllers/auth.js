import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { validationResult } from 'express-validator';
const register = async (req, res) => {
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

    const accessToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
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
// POST /api/auth/register  {name, email, password, role}
//   → validate input (express-validator)
//   → does this email already exist? yes → 409 error
//   → create user (pre-save hook hashes password)
//   → issue tokens
//   → respond with user (no password) + access token