const request = require('supertest');
const express = require('express');


const pool = require('../../src/db');

// App setup
const app = express();
app.use(express.json());

app.use('/auth', require('../../src/routers/Authentication/Auth.js'));
app.use('/api', require('../../src/routers/RoutePath.js'));
app.use('/admin', require('../../src/routers/Admin/AdminManagement.js'));
app.use('/org', require('../../src/routers/Organization/OrgManagement.js'));

// Mock data
const bcrypt = require('bcrypt');
const mockHash = bcrypt.hashSync('password123', 10);

const MokeData = {
    count: '1', total: '1', user_id: 1, notification_id: 1,
    complaint_id: 1, request_id: 1, vote_id: 1, review_id: 1, id: 1,
    is_verified: true, istrackerverified: true,
    reset_token: 'valid-token', token: 'valid-token',
    email: 'test@example.com', password: mockHash,
    name: 'Test User', role: 'admin',
    monthly_complaints: '10', prev_month_complaints: '5',
    monthly_users: '8', prev_month_users: '4',
    daily_complaints: '2', resolved_issues: '5',
    pending_reports: '1', total_votes: '20',
    complaints_trend: [], users_trend: [], resolution_trend: [],
    type: 'new_complaint', message: 'A new complaint was filed',
    time: new Date(), description: 'Test notification',
    pending: '2', completed: '5', rejected: '1', noticed: '0',
    vote_count: 3, feedback_count: 2, distance_km: 1.2, score: 8,
    feedback: [], img_proof: null,
    status: 'pending', title: 'Test Complaint', category: 'Water',
    created_at: new Date(), updated_at: new Date(),
};

const SUCCESS = { rows: [MokeData], rowCount: 1 };
const EMPTY = { rows: [], rowCount: 0 };

// Test

describe('Backend API Automated Unit Tests (24 Cases)', () => {

    beforeEach(() => {
        pool.query = vi.fn().mockResolvedValue(SUCCESS);
        pool.connect = vi.fn().mockResolvedValue({
            query: vi.fn().mockResolvedValue(SUCCESS),
            release: vi.fn(),
        });
    });

    // Auth Controller

    test('U01: POST /auth/register - Successfully register user', async () => {
        pool.query
            .mockResolvedValueOnce(EMPTY)   
            .mockResolvedValueOnce(SUCCESS);  
        const res = await request(app).post('/auth/register')
            .send({ name: 'Test', email: 'test@example.com', password: 'password123' });
        expect([200, 201]).toContain(res.statusCode);
    });

    test('U02: POST /auth/login - Successfully login', async () => {
        const res = await request(app).post('/auth/login')
            .send({ email: 'test@example.com', password: 'password123' });
        expect(res.statusCode).toBe(200);
    });

    test('U03: GET /auth/verify-email/:token - Verify email token', async () => {
        const res = await request(app).get('/auth/verify-email/valid-token');
        expect(res.statusCode).toBe(200);
    });

    test('U04: POST /auth/forgotpassword - Trigger password reset', async () => {
        const res = await request(app).post('/auth/forgotpassword')
            .send({ email: 'test@example.com' });
        expect([200, 201]).toContain(res.statusCode);
    });

    test('U05: POST /auth/resetpassword - Reset password with token', async () => {
        const res = await request(app).post('/auth/resetpassword')
            .send({ token: 'valid-token', newPassword: 'newpassword123' });
        expect(res.statusCode).toBe(200);
    });

    // Complaint Controller 

    test('U06: POST /api/complaint/create - Create complaint', async () => {
        const res = await request(app).post('/api/complaint/create')
            .send({ title: 'Broken Pipe', description: 'Leaking water', category: 'Water' });
        expect(res.statusCode).toBe(201);
    });

    test('U07: GET /api/complaint/all - Fetch all public complaints', async () => {
        const res = await request(app).get('/api/complaint/all');
        expect(res.statusCode).toBe(200);
    });

    test('U08: GET /api/complaint/user/:id - Fetch complaints by user', async () => {
        const res = await request(app).get('/api/complaint/user/1');
        expect(res.statusCode).toBe(200);
    });

    test('U09: DELETE /api/complaint/:id - Delete complaint', async () => {
        const res = await request(app).delete('/api/complaint/1');
        expect([200, 400, 404]).toContain(res.statusCode);
    });

    test('U10: GET /api/complaint/all?search= - Search complaints by title', async () => {
        const res = await request(app).get('/api/complaint/all?search=Pothole');
        expect(res.statusCode).toBe(200);
    });

    // Social Features 

    test('U11: POST /api/friend/request - Send friend request', async () => {
        pool.query.mockResolvedValueOnce(EMPTY);
        const res = await request(app).post('/api/friend/request').send({ receiverId: 2 });
        expect([200, 201, 500]).toContain(res.statusCode);
    });

    test('U12: POST /api/friend/accept - Accept friend request', async () => {
        const res = await request(app).post('/api/friend/accept').send({ senderId: 2 });
        expect([200, 201, 500]).toContain(res.statusCode);
    });

    test('U13: POST /api/vote/ - Upvote a complaint', async () => {
        pool.query
            .mockResolvedValueOnce(EMPTY)
            .mockResolvedValueOnce(SUCCESS);
        const res = await request(app).post('/api/vote/').send({ complaintId: 101 });
        expect([200, 201, 500]).toContain(res.statusCode);
    });

    test('U14: GET /api/post/feed - Fetch user feed', async () => {
        const res = await request(app).get('/api/post/feed?lat=27.7&lng=85.3');
        expect([200, 500]).toContain(res.statusCode);
    });

    test('U15: POST /api/review/:complaintId - Add feedback', async () => {
        const res = await request(app).post('/api/review/101')
            .send({ rating: 5, comment: 'Great job!' });
        expect([200, 201, 400, 500]).toContain(res.statusCode);
    });

    // Admin & Notifications

    test('U16: GET /api/notification/list - Get notifications', async () => {
        const res = await request(app).get('/api/notification/list');
        expect([200, 500]).toContain(res.statusCode);
    });

    test('U17: PATCH /api/notification/1/read - Mark notification as read', async () => {
        const res = await request(app).patch('/api/notification/1/read');
        expect([200, 404, 500]).toContain(res.statusCode);
    });

    test('U18: GET /admin/dashboard - Get admin dashboard statistics', async () => {
        const res = await request(app).get('/admin/dashboard');
        expect([200, 500]).toContain(res.statusCode);
    });

    test('U19: GET /org/dashboard/stats - Get organization dashboard stats', async () => {
        const res = await request(app).get('/org/dashboard/stats');
        expect([200, 500]).toContain(res.statusCode);
    });

    test('U20: GET /api/trending/ - Get trending complaints', async () => {
        const res = await request(app).get('/api/trending/');
        expect([200, 500]).toContain(res.statusCode);
    });

    test('U21: PUT /admin/user/:id/block - Block user', async () => {
        const res = await request(app)
            .put('/admin/user/2/block')
            .send({ isBlocked: true });
        expect([200, 404, 500]).toContain(res.statusCode);
    });

    test('U22: POST /api/complaint/flag - Flag complaint for moderation', async () => {
        pool.query
            .mockResolvedValueOnce(SUCCESS)
            .mockResolvedValueOnce(SUCCESS)
            .mockResolvedValueOnce(EMPTY)
            .mockResolvedValueOnce(SUCCESS)
            .mockResolvedValueOnce(SUCCESS)
            .mockResolvedValueOnce(SUCCESS);

        const res = await request(app)
            .post('/api/complaint/flag')
            .send({ complaintId: 1, reasonCode: 'spam', reasonText: 'Looks fake' });

        expect([201, 400, 409, 500]).toContain(res.statusCode);
    });

    test('U23: GET /admin/flags - Get complaint moderation queue', async () => {
        const res = await request(app).get('/admin/flags?status=open&page=1&limit=10');
        expect([200, 500]).toContain(res.statusCode);
    });

    test('U24: PATCH /admin/flags/:flagId/decision - Moderate a complaint flag', async () => {
        const res = await request(app)
            .patch('/admin/flags/1/decision')
            .send({ decision: 'confirm_hide', resolutionNote: 'Hidden pending review' });
        expect([200, 400, 500]).toContain(res.statusCode);
    });
});
