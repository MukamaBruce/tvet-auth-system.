const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Forbidden: insufficient role' });
        }
        next();
    };
};

// Example
app.get('/admin-only', authMiddleware, roleMiddleware(['admin']), (req, res) => {
    res.json({ message: 'Welcome Admin' });
});
