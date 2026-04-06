const express = require('express');
const router = express.Router();
const multer = require('multer');
const { SendSupportRequest } = require('../controllers/Support');

const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 
    }
});

// Send support request
router.post('/send', upload.single('attachment'), async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Log incoming request for debugging
        console.log('Support request received:', { name, email, subject, message: message?.substring(0, 50) });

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
