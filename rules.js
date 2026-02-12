const customRulesMiddleware = (req, res, next) => {
    const hour = new Date().getHours();

    if (req.user.role === 'user' && (hour < 9 || hour > 17)) {
        return res.status(403).json({ message: 'Access only during working hours' });
    }

    // Example: block inactive users
    if (req.user.status === 'inactive') {
        return res.status(403).json({ message: 'User inactive' });
    }

    next();
};

app.get('/special-resource', authMiddleware, customRulesMiddleware, (req, res) => {
    res.json({ message: 'Access granted with custom rules' });
});
