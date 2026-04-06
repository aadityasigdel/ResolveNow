const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../logs');

// Ensure logs directory exists
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

const getTimestamp = () => new Date().toISOString();

const logger = {
    // Info level logging
    info: (message, metadata = {}) => {
        const logEntry = `[${getTimestamp()}] INFO: ${message} ${Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : ''}\n`;
        console.log(logEntry);
        fs.appendFileSync(path.join(logDir, 'info.log'), logEntry);
    },

    // Error level logging
    error: (message, error = null, metadata = {}) => {
        const stack = error?.stack || '';
        const errorMessage = error?.message || '';
        const logEntry = `[${getTimestamp()}] ERROR: ${message}\n${errorMessage ? `Message: ${errorMessage}\n` : ''}${stack ? `Stack: ${stack}\n` : ''}${Object.keys(metadata).length > 0 ? `Metadata: ${JSON.stringify(metadata)}\n` : ''}\n`;
        console.error(logEntry);
        fs.appendFileSync(path.join(logDir, 'error.log'), logEntry);
    },

    // Warning level logging
    warn: (message, metadata = {}) => {
        const logEntry = `[${getTimestamp()}] WARN: ${message} ${Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : ''}\n`;
        console.warn(logEntry);
        fs.appendFileSync(path.join(logDir, 'warn.log'), logEntry);
    },

    // Debug level logging (only in development)
    debug: (message, metadata = {}) => {
        if (process.env.NODE_ENV !== 'production') {
            const logEntry = `[${getTimestamp()}] DEBUG: ${message} ${Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : ''}\n`;
            console.log(logEntry);
            fs.appendFileSync(path.join(logDir, 'debug.log'), logEntry);
        }
    },

    // Database operations logging
    db: (operation, query, metadata = {}) => {
        const logEntry = `[${getTimestamp()}] DB [${operation}]: ${query} ${Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : ''}\n`;
        if (process.env.NODE_ENV !== 'production') {
            console.log(logEntry);
        }
        fs.appendFileSync(path.join(logDir, 'database.log'), logEntry);
    },

    // Admin action logging
    admin: (action, adminId, targetId, metadata = {}) => {
        const logEntry = `[${getTimestamp()}] ADMIN ACTION: ${action}\nAdmin ID: ${adminId}\nTarget ID: ${targetId}\n${Object.keys(metadata).length > 0 ? `Details: ${JSON.stringify(metadata)}\n` : ''}\n`;
        console.log(logEntry);
        fs.appendFileSync(path.join(logDir, 'admin.log'), logEntry);
    },

    // API request/response logging
    api: (method, endpoint, statusCode, duration, metadata = {}) => {
        const logEntry = `[${getTimestamp()}] API [${method}] ${endpoint} - Status: ${statusCode} - Duration: ${duration}ms ${Object.keys(metadata).length > 0 ? JSON.stringify(metadata) : ''}\n`;
        if (process.env.NODE_ENV !== 'production') {
            console.log(logEntry);
        }
        fs.appendFileSync(path.join(logDir, 'api.log'), logEntry);
    }
};

module.exports = logger;
