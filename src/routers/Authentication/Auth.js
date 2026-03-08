const express = require('express');
const route = express.Router();
const bcrypt = require('bcrypt');
const crypto = require("crypto");
const jwt = require('jsonwebtoken');
const pool = require('../../db');
const { CreateUser } = require('../../controllers/User');
const { resetPassword } = require('../../controllers/Auth/ResetPassword');
const { forgotPassword } = require('../../controllers/Auth/ForgotPassword');


// Login
route.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const result = await pool.query(
      'SELECT user_id, name, email, role, password FROM users WHERE email = $1',
      [email]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '3d' }
    );


    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      success: true,
      token,
      user: userWithoutPassword
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});



// Register
route.post('/register', async (req, res) => {
  try {
    let { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }


    name = name.trim();
    email = email.trim().toLowerCase();


    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }


    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }


    const user = await CreateUser(email, password, name);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user
    });

  } catch (err) {
    console.error("Register error:", err);

    if (err.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

    if (err.message === "Email already registered") {
      return res.status(409).json({
        success: false,
        message: err.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

//forgot passord
route.post("/forgotpassword", async (req, res) => {
  const token = await forgotPassword(req.body.email);
  res.json({ success: true, token });
});


//resetpassword
route.post("/resetpassword", async (req, res) => {
  const ok = await resetPassword(
    req.body.token,
    req.body.newPassword
  );

  if (!ok) return res.status(400).json({ error: "Invalid token" });
  res.json({ success: true });
});


module.exports = route;
