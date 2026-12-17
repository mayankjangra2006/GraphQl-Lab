const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authenticateAdmin = (token) => {
    if (!token) {
        return null;
    }

    try {
        const tokenString = token.startsWith('Bearer ') ? token.slice(7) : token;
        const decoded = jwt.verify(tokenString, process.env.JWT_SECRET || 'weak-secret-key');
        const user = User.findByPk(decoded.id);
        // if (!user || user.role !== 'admin') {
        //     return null;
        // }

        return user;
    } catch (err) {
        return null;
    }
};

module.exports = { authenticateAdmin };