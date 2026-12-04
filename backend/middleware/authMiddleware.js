const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const attachUserIfPresent = async (req, res, next, requireAuth) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
        req.user = null;
        if (requireAuth) {
            return res.status(401).json({ success: false, message: 'Not authorized, authorization token required.' });
        }
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', decoded.id)
            .single();

        if (error || !user) {
            if (requireAuth) {
                return res.status(401).json({ success: false, message: 'User account no longer exists.' });
            }
            req.user = null;
            return next();
        }

        req.user = user;
        return next();
    } catch {
        if (requireAuth) {
            return res.status(401).json({ success: false, message: 'Not authorized, token validation failed.' });
        }
        req.user = null;
        return next();
    }
};

const protect = async (req, res, next) => {
    return attachUserIfPresent(req, res, next, true);
};

const protectOptional = async (req, res, next) => {
    return attachUserIfPresent(req, res, next, false);
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Access denied: Admin privileges required.' });
    }
};

module.exports = { protect, protectOptional, admin };
