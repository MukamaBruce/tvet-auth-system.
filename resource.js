app.get('/user/:id', authMiddleware, (req, res) => {
    const requestedId = parseInt(req.params.id);

    if (req.user.role !== 'admin' && req.user.id !== requestedId) {
        return res.status(403).json({ message: 'Forbidden: cannot access others data' });
    }

    res.json({ message: `Access granted for user ${requestedId}` });
});
