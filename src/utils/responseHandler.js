const { ApiResponse } = require('./ApiResponse');
const { ApiError } = require('./ApiError');
const logger = require('./logger');


const responseHandler = {

    success: (res, statusCode = 200, data = null, message = 'Success') => {
        const response = new ApiResponse(statusCode, data, message);
        logger.api('RESPONSE', 'success', statusCode, 0, { message });
        return res.status(statusCode).json(response);
    },


    error: (res, statusCode = 500, message = 'Something went wrong', errors = [], error = null) => {
        const apiError = new ApiError(statusCode, message, errors);
        if (error) {
            logger.error(message, error, { statusCode });
        } else {
            logger.error(message);
        }
        return res.status(statusCode).json(apiError);
    },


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


    badRequest: (res, message = 'Invalid request') => {
        return responseHandler.error(res, 400, message);
    },


    unauthorized: (res, message = 'Unauthorized') => {
        logger.warn('Unauthorized access attempt', { message });
        return responseHandler.error(res, 401, message);
    },


    forbidden: (res, message = 'Forbidden') => {
        logger.warn('Forbidden access attempt', { message });
        return responseHandler.error(res, 403, message);
    },

    notFound: (res, resource = 'Resource') => {
        return responseHandler.error(res, 404, `${resource} not found`);
    },


    serverError: (res, message = 'Internal server error', error = null) => {
        return responseHandler.error(res, 500, message, [], error);
    },


    conflict: (res, message = 'Resource already exists') => {
        return responseHandler.error(res, 409, message);
    },


    validationError: (res, errors = []) => {
        return responseHandler.error(res, 422, 'Validation failed', errors);
    }
};

module.exports = { responseHandler };
