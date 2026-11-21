const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const sharp = require('sharp');
const pool = require('../../src/db');

// Setup a dedicated express app with only the complaint router mounted,
// mirroring the production route tree for POST /api/complaint/report/resolve.
const app = express();
app.use(express.json());
app.use('/api/complaint', require('../../src/routers/complaint.routes.js'));

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
const generateToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

const COMPLAINT_ID = 101;
const OWNER_ID = 10;

describe('P0K-01: Complaint Resolution Ownership Authorization', () => {
    let validPngBuffer;

    beforeAll(async () => {
        validPngBuffer = await sharp({
            create: { width: 16, height: 16, channels: 3, background: { r: 10, g: 200, b: 10 } },
        }).png().toBuffer();
    });

    // Builds a fresh transaction-client mock per test so we can assert exactly
    // which statements ran (ownership must block before any mutation).
    const mockClient = (overrides = {}) => {
        const calls = [];
        const client = {
            query: vi.fn().mockImplementation((sql) => {
                const text = typeof sql === 'string' ? sql : (sql.text || '');
                calls.push(text);

                if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') {
                    return Promise.resolve();
                }

                if (text.includes('SELECT complaint_id, status, user_id')) {
                    return Promise.resolve(
                        overrides.complaint !== undefined
                            ? overrides.complaint
                            : { rows: [{ complaint_id: COMPLAINT_ID, status: 'Pending', user_id: OWNER_ID }], rowCount: 1 }
                    );
                }

                if (text.includes('SELECT report_id')) {
                    return Promise.resolve({ rows: [{ report_id: 1 }], rowCount: 1 });
                }

                if (text.includes('UPDATE complaint_report')) {
                    return Promise.resolve({ rows: [], rowCount: 1 });
                }

                if (text.includes('UPDATE complaint')) {
                    return Promise.resolve({
                        rows: [{ complaint_id: COMPLAINT_ID, status: 'Resolved' }],
                        rowCount: 1,
                    });
                }

                if (text.includes('INSERT INTO notification')) {
                    return Promise.resolve({ rows: [], rowCount: 1 });
                }

                return Promise.resolve({ rows: [], rowCount: 1 });
            }),
            release: vi.fn(),
            calls,
        };
        return client;
    };

    let currentClient;
    beforeEach(() => {
        currentClient = mockClient();
        pool.connect = vi.fn().mockResolvedValue(currentClient);
    });

    const resolveRequest = (token) => {
        const req = request(app).post('/api/complaint/report/resolve');
        if (token) req.set('Authorization', `Bearer ${token}`);
        else req.set('x-test-guest', 'true'); // forces the real "no token" 401 path, bypassing the VITEST default-admin shortcut
        return req.field('complaintId', String(COMPLAINT_ID)).attach('img_proof', validPngBuffer, 'proof.png');
    };

    it('allows the original complainant to resolve their own complaint (200)', async () => {
        const token = generateToken({ user_id: OWNER_ID, role: 'citizen', email: 'owner@example.com' });
        const res = await resolveRequest(token);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(currentClient.calls.some((c) => c.includes('UPDATE complaint '))).toBe(true);
    });

    it('denies another citizen from resolving someone else\u2019s complaint (403) without mutating it', async () => {
        const token = generateToken({ user_id: 20, role: 'citizen', email: 'other@example.com' });
        const res = await resolveRequest(token);

        expect(res.statusCode).toBe(403);
        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/not authorized/i);
        expect(currentClient.calls.some((c) => c.includes('UPDATE complaint_report'))).toBe(false);
        expect(currentClient.calls.some((c) => c.includes('UPDATE complaint '))).toBe(false);
        expect(currentClient.calls).toContain('ROLLBACK');
    });

    it('denies an organization-role account from resolving another user\u2019s complaint (403)', async () => {
        const token = generateToken({ user_id: 99, role: 'organization', email: 'org@example.com' });
        const res = await resolveRequest(token);

        expect(res.statusCode).toBe(403);
        expect(res.body.error).toMatch(/not authorized/i);
        expect(currentClient.calls.some((c) => c.includes('UPDATE complaint '))).toBe(false);
    });

    it('denies an admin-role account from resolving another user\u2019s complaint - no override (403)', async () => {
        const token = generateToken({ user_id: 99, role: 'admin', email: 'admin@example.com' });
        const res = await resolveRequest(token);

        expect(res.statusCode).toBe(403);
        expect(res.body.error).toMatch(/not authorized/i);
        expect(currentClient.calls.some((c) => c.includes('UPDATE complaint '))).toBe(false);
    });

    it('returns 404 for a nonexistent complaint', async () => {
        currentClient = mockClient({ complaint: { rows: [], rowCount: 0 } });
        pool.connect = vi.fn().mockResolvedValue(currentClient);

        const token = generateToken({ user_id: OWNER_ID, role: 'citizen', email: 'owner@example.com' });
        const res = await resolveRequest(token);

        expect(res.statusCode).toBe(404);
        expect(res.body.error).toMatch(/not found/i);
    });

    it('rejects unauthenticated requests (401) before any ownership check', async () => {
        const res = await resolveRequest(null);

        expect(res.statusCode).toBe(401);
        expect(pool.connect).not.toHaveBeenCalled();
    });
});
