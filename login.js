const jwt = require('jsonwebtoken');
const SECRET_KEY = 'supersecretkey';

app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const [userResult] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    const user = userResult[0];
    
    if (!user) return res.status(401).json({ message: 'Invalid username or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });

    // Create JWT
    const token = jwt.sign(
        { id: user.id, role: user.role, department: user.department },
        SECRET_KEY,
        { expiresIn: '1h' }
    );

    res.json({ token });
});
