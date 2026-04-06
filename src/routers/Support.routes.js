const express = require('express');
const router = express.Router();
const multer = require('multer');
const { SendSupportRequest } = require('../controllers/Support');

// Setup multer for file uploads (memory storage - max 5MB)
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
});

// Send support request
router.post('/send', upload.single('attachment'), async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        const result = await SendSupportRequest(
            name, 
            email, 
            subject, 
            message, 
            req.file
        );

        res.json(result);
    } catch (error) {
        console.error('Support request error:', error);
        res.status(400).json({ 
            success: false, 
            error: error.message || 'Failed to send support request' 
        });
    }
});

module.exports = router;
