const departmentMiddleware = (allowedDepartments) => {
    return (req, res, next) => {
        if (!allowedDepartments.includes(req.user.department)) {
            return res.status(403).json({ message: 'Forbidden: wrong department' });
        }
        next();
    };
};

// Example
app.get('/finance-tool', authMiddleware, departmentMiddleware(['Finance']), (req, res) => {
    res.json({ message: 'Welcome Finance user' });
});
