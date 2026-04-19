// ── Environment (must be first so db.js VITEST guard fires before any require) ──
process.env.VITEST = 'true';
process.env.JWT_SECRET = 'test-secret';
process.env.PORT = '3001';
process.env.DB_USER = 'test';
process.env.DB_HOST = 'localhost';
process.env.DB_NAME = 'test';
process.env.DB_PASSWORD = 'test';
process.env.DB_PORT = '5432';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.SENDGRID_API_KEY = 'SG.test_key';



//  rate limit
vi.mock('express-rate-limit', () => ({
    default: () => (req, res, next) => next(),
}));

//  SendGrid
vi.mock('../src/utils/sendgridMailer', () => ({
    sendEmail: vi.fn(() => Promise.resolve({ success: true })),
}));

//  nodemailer
vi.mock('nodemailer', () => ({
    createTransport: vi.fn(() => ({
        sendMail: vi.fn(() => Promise.resolve({ messageId: 'test-id' })),
    })),
}));

//  socket.io
vi.mock('socket.io', () => ({
    Server: vi.fn(() => ({
        on: vi.fn(),
        to: vi.fn().mockReturnThis(),
        emit: vi.fn(),
    })),
}));
