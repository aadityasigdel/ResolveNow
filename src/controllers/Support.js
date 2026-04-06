const nodemailer = require('nodemailer');

// Setup email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
});

// Verify transporter connection on startup
transporter.verify((error, success) => {
    if (error) {
        console.error('Email transporter error:', error);
    } else {
        console.log('Email transporter ready:', success);
    }
});

// Send support request
const SendSupportRequest = async (name, email, subject, message, attachment = null) => {
    if (!name || !email || !subject || !message) {
        throw new Error('All fields (name, email, subject, message) are required');
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
        throw new Error('Email service not configured. Missing EMAIL_USER or EMAIL_PASSWORD');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new Error('Invalid email format');
    }

    // Prepare email attachments
    const attachments = [];
    if (attachment) {
        attachments.push({
            filename: attachment.originalname,
            content: attachment.buffer,
            contentType: attachment.mimetype,
        });
    }

    try {
        // Send email to support team
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.SUPPORT_EMAIL || 'support@resolvenow.com',
            subject: `Support Request: ${subject}`,
            html: `
                <h2>New Support Request</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Message:</strong></p>
                <p>${message.replace(/\n/g, '<br>')}</p>
            `,
            replyTo: email,
            attachments,
        });

        // Send confirmation email to user
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Support Request Received',
            html: `
                <h2>Your support request has been received</h2>
                <p>Hi ${name},</p>
                <p>Thank you for contacting us. We have received your support request regarding: <strong>${subject}</strong></p>
                <p>Our team will review your message and get back to you within 24 hours.</p>
                <p>Best regards,<br>ResolveNow Support Team</p>
            `,
        });

        return {
            success: true,
            message: 'Support request sent successfully'
        };
    } catch (emailError) {
        console.error('Email sending error:', emailError);
        throw new Error(`Failed to send email: ${emailError.message}`);
    }
};

module.exports = { SendSupportRequest };
