const express = require('express');
const router = express.Router();
const { sendSupportRequest } = require('../controllers/Support');
const { createUploadMiddleware } = require('../middleware/uploadSecurity');

const uploadSupportAttachment = createUploadMiddleware('attachment', {
    required: false,
    maxDimension: 4096,
    limitErrorMessage: "Image must be 5MB or smaller",
});

// Send support request
router.post('/send', uploadSupportAttachment, async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        const result = await sendSupportRequest(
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
