const jwt = require('jsonwebtoken');

const authenticate = (token) => {
    if (!token) return null;

    try {
        const tokenString = token.startsWith('Bearer ') ? token.slice(7) : token;
        const decoded = jwt.verify(tokenString, process.env.JWT_SECRET || 'weak-secret-key');
        
        // return user data from token
        return {
            id: decoded.id,
            email: decoded.email
        };
    } catch (error) {
        console.error('Authentication error:', error.message);
        return null;
    }
};

const requireAuth = (req, res, next) => {
    const token = req.query.token || req.headers.authorization;
    
    if (!token) {
        return res.redirect('/login');
    }

    try {
        const user = authenticate(token);
        if (!user) {
            return res.redirect('/login');
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.redirect('/login');
    }
};

const createToken = (user) => {
    return jwt.sign(
        { 
            id: user.id, 
            email: user.email 
        },
        process.env.JWT_SECRET || 'weak-secret-key',
        { 
            expiresIn: '24h' 
        }
    );
};

module.exports = {
    authenticate,
    requireAuth,
    createToken
};
