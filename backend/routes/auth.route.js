import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

const router = express.Router();

// REGISTER
router.post('/register', async (req, res) => {
  try {
    // 1. Destructure new fields (phone, address) from request body
    const { name, email, password, role, department, phone, address } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 2. Create new user with Phone and Address
    const newUser = new User({ 
      name, 
      email, 
      password: hashedPassword, 
      phone,     // <--- Added
      address,   // <--- Added
      role, 
      // Only set department if role is officer or worker
      department: (role === 'officer' || role === 'worker') ? department : undefined 
    });

    await newUser.save();
    
    res.status(201).json({ message: "User registered successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const validPassword = await bcrypt.compare(req.body.password, user.password);
    if (!validPassword) return res.status(400).json({ message: "Invalid credentials" });

    // Include Department in the token
    const token = jwt.sign(
      { id: user._id, role: user.role, department: user.department }, 
      process.env.JWT_SECRET
    );
    
    const { password, ...userData } = user._doc;
    res.status(200).json({ ...userData, token });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    // Fetch all users except the one requesting (optional)
    // Sort by role so Officers/Workers come first
    const users = await User.find().select('-password').sort({ role: 1 });
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. DELETE USER (For Admin Dashboard)
router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;