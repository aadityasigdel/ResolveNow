const { ApiResponse } = require('./ApiResponse');
const { ApiError } = require('./ApiError');
const logger = require('./logger');

/**
 * Standardized response handler for all API endpoints
 * Ensures consistent response format across the application
 */

const responseHandler = {
    /**
     * Success response handler
     * @param {Object} res - Express response object
     * @param {number} statusCode - HTTP status code (default: 200)
     * @param {any} data - Response data
     * @param {string} message - Success message
     */
    success: (res, statusCode = 200, data = null, message = 'Success') => {
        const response = new ApiResponse(statusCode, data, message);
        logger.api('RESPONSE', 'success', statusCode, 0, { message });
        return res.status(statusCode).json(response);
    },

    /**
     * Error response handler
     * @param {Object} res - Express response object
     * @param {number} statusCode - HTTP status code (default: 500)
     * @param {string} message - Error message
     * @param {Array} errors - Array of errors (optional)
     * @param {Object} error - Error object for logging
     */
    error: (res, statusCode = 500, message = 'Something went wrong', errors = [], error = null) => {
        const apiError = new ApiError(statusCode, message, errors);
        if (error) {
            logger.error(message, error, { statusCode });
        } else {
            logger.error(message);
        }
        return res.status(statusCode).json(apiError);
    },

    /**
     * Paginated response handler
     * @param {Object} res - Express response object
     * @param {number} statusCode - HTTP status code
     * @param {Array} data - Array of data items
     * @param {number} total - Total count of items
     * @param {number} page - Current page
     * @param {number} limit - Items per page
     * @param {string} message - Success message
     */
    paginated: (res, statusCode = 200, data = [], total = 0, page = 1, limit = 10, message = 'Success') => {
        const response = new ApiResponse(statusCode, 
            {
                items: data,
                pagination: {
                    count: data.length,
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            }, 
            message
        );
        return res.status(statusCode).json(response);
    },

    /**
     * Bad request handler
     * @param {Object} res - Express response object
     * @param {string} message - Error message
     */
    badRequest: (res, message = 'Invalid request') => {
        return responseHandler.error(res, 400, message);
    },

    /**
     * Unauthorized handler
     * @param {Object} res - Express response object
     * @param {string} message - Error message
     */
    unauthorized: (res, message = 'Unauthorized') => {
        logger.warn('Unauthorized access attempt', { message });
        return responseHandler.error(res, 401, message);
    },

    /**
     * Forbidden handler
     * @param {Object} res - Express response object
     * @param {string} message - Error message
     */
    forbidden: (res, message = 'Forbidden') => {
        logger.warn('Forbidden access attempt', { message });
        return responseHandler.error(res, 403, message);
    },

    /**
     * Not found handler
     * @param {Object} res - Express response object
     * @param {string} resource - Resource name
     */
    notFound: (res, resource = 'Resource') => {
        return responseHandler.error(res, 404, `${resource} not found`);
    },

    /**
     * Server error handler
     * @param {Object} res - Express response object
     * @param {string} message - Error message
     * @param {Error} error - Error object
     */
    serverError: (res, message = 'Internal server error', error = null) => {
        return responseHandler.error(res, 500, message, [], error);
    },

    /**
     * Conflict handler (duplicate/conflict error)
     * @param {Object} res - Express response object
     * @param {string} message - Error message
     */
    conflict: (res, message = 'Resource already exists') => {
        return responseHandler.error(res, 409, message);
    },

    /**
     * Validation error handler
     * @param {Object} res - Express response object
     * @param {Array} errors - Array of validation errors
     */
    validationError: (res, errors = []) => {
        return responseHandler.error(res, 422, 'Validation failed', errors);
    }
};

module.exports = { responseHandler };
