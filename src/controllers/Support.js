const { sendEmail } = require('../utils/sendgridMailer');

// Send support request
const SendSupportRequest = async (name, email, subject, message, attachment = null) => {
    if (!name || !email || !subject || !message) {
        throw new Error('All fields (name, email, subject, message) are required');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new Error('Invalid email format');
    }

    try {
        console.log('Attempting to send email to support team via SendGrid...');
        
        // Send email to support team
        const supportEmailHtml = `
            <h2>New Support Request</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, '<br>')}</p>
        `;

        await sendEmail({
            to: process.env.SUPPORT_EMAIL || 'aadityasigdel953@gmail.com',
            subject: `Support Request: ${subject}`,
            html: supportEmailHtml,
        });
        
        console.log('Support email sent successfully');

        console.log('Attempting to send confirmation email to user...');
        
        // Send confirmation email to user
        const userEmailHtml = `
            <h2>Your support request has been received</h2>
            <p>Hi ${name},</p>
            <p>Thank you for contacting us. We have received your support request regarding: <strong>${subject}</strong></p>
            <p>Our team will review your message and get back to you within 24 hours.</p>
            <p>Best regards,<br>ResolveNow Support Team</p>
        `;

        await sendEmail({
            to: email,
            subject: 'Support Request Received',
            html: userEmailHtml,
        });
        
        console.log('Confirmation email sent successfully');

        return {
            success: true,
            message: 'Support request sent successfully'
        };
    } catch (emailError) {
        console.error('Email sending error:', emailError.message);
        console.error('Full error:', emailError);
        throw new Error(`Failed to send email: ${emailError.message}`);
    }
};

module.exports = { SendSupportRequest };
