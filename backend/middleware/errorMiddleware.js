const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;

    if (err.code === 'PGRST116') {
        statusCode = 404;
        message = 'Resource not found.';
    }

    if (err.code === '22P02') {
        statusCode = 400;
        message = 'Invalid ID format.';
    }

    if (err.code === '23505') {
        statusCode = 400;
        message = 'A record with this value already exists.';
    }

    res.status(statusCode).json({
        success: false,
        message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

module.exports = { notFound, errorHandler };
