const express = require('express');
const route = express.Router();
const bcrypt = require('bcrypt');
const crypto = require("crypto");
const jwt = require('jsonwebtoken');
const pool = require('../../db');
const { CreateUser } = require('../../controllers/User');
const { resetPassword } = require('../../controllers/Auth/ResetPassword');
const { forgotPassword } = require('../../controllers/Auth/ForgotPassword');
const transporter = require("../../utils/mailer");
const rateLimit = require('express-rate-limit');

// Brute-force protection for Auth paths
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // Limit each IP to 20 requests per window
    message: { success: false, message: "Too many login attempts, please try again later." }
});

// Login
route.post('/login', authLimiter, async (req, res) => {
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
route.post('/register', authLimiter, async (req, res) => {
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

    const verificationToken = crypto.randomBytes(32).toString("hex");
    const user = await CreateUser(email, password, name, verificationToken);

    const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const verificationLink = `${baseUrl}/login?verified=true&token=${verificationToken}`;

    await transporter.sendMail({
        from: `"ResolveNow" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Welcome to ResolveNow - Verify your Email",
        html: `
            <h2>Welcome to ResolveNow, ${name}!</h2>
            <p>Please click the link below to verify your email address and activate your account:</p>
            <a href="${verificationLink}" style="display: inline-block; padding: 10px 20px; background-color: #0EA5E9; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a>
            <br/><br/>
            <p>Or copy this link: ${verificationLink}</p>
        `
    }).catch(err => console.error("Failed to send welcome email:", err));

    return res.status(201).json({
      success: true,
      message: "User registered successfully. Please check your email to verify your account.",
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
route.post("/forgotpassword", authLimiter, async (req, res) => {
  const token = await forgotPassword(req.body.email);
  res.json({ success: true, token });
});

// Verify Email
route.get("/verify-email/:token", async (req, res) => {
    try {
        const { token } = req.params;
        
        const result = await pool.query(
            "SELECT user_id FROM users WHERE email_verification_token = $1", 
            [token]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ success: false, message: "Invalid or expired verification token." });
        }

        await pool.query(
            "UPDATE users SET isTrackerVerified = TRUE, email_verification_token = NULL WHERE user_id = $1",
            [result.rows[0].user_id]
        );

        res.status(200).json({ success: true, message: "Email verified successfully! You can now log in." });
    } catch (error) {
        console.error("Email verification error:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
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


const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Google Login
route.post('/google', async (req, res) => {
  try {
    const { token: googleToken } = req.body;

    if (!googleToken) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    // Verify Google Token
    const ticket = await googleClient.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: google_id, email, name, picture: avatar } = payload;

    // 1. Check if user exists by google_id
    let result = await pool.query(
      'SELECT user_id, name, email, role FROM users WHERE google_id = $1',
      [google_id]
    );

    let user = result.rows[0];

    // 2. If not found by google_id, check by email
    if (!user) {
      result = await pool.query(
        'SELECT user_id, name, email, role, google_id FROM users WHERE email = $1',
        [email]
      );
      user = result.rows[0];

      if (user) {
        // Link google_id to existing account
        await pool.query(
          'UPDATE users SET google_id = $1, auth_provider = $2 WHERE user_id = $3',
          [google_id, 'google', user.user_id]
        );
      } else {
        // 3. Create new user
        const newUserResult = await pool.query(
          `INSERT INTO users (name, email, google_id, avatar, role, auth_provider) 
           VALUES ($1, $2, $3, $4, $5, $6) 
           RETURNING user_id, name, email, role`,
          [name, email, google_id, avatar, 'user', 'google']
        );
        user = newUserResult.rows[0];
      }
    }

    // Generate JWT
    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '3d' }
    );

    res.status(200).json({
      success: true,
      token,
      user
    });

  } catch (err) {
    console.error('Google Login error:', err);
    res.status(500).json({ message: 'Google authentication failed' });
  }
});

module.exports = route;
