// server.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

const SECRET_KEY = 'supersecretkey'; // Change this to something secure

// --- MySQL Connection ---
const db = mysql.createPool({
    host: 'localhost',        // Your MySQL host
    user: 'root',             // Your MySQL username
    password: '', // Your MySQL password
    database: 'tvet_registration' // Your database
});

// --- Middlewares ---

// Auth middleware: check JWT
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Token missing' });

    try {
        const payload = jwt.verify(token, SECRET_KEY);
        req.user = payload;
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Token invalid or expired' });
    }
};

// Role-based middleware
const roleMiddleware = (allowedRoles) => (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Forbidden: insufficient role' });
    }
    next();
};

// Department-based middleware
const departmentMiddleware = (allowedDepartments) => (req, res, next) => {
    if (!allowedDepartments.includes(req.user.department)) {
        return res.status(403).json({ message: 'Forbidden: wrong department' });
    }
    next();
};

// Custom business rules middleware (example: only working hours)
const customRulesMiddleware = (req, res, next) => {
    const hour = new Date().getHours();
    if (req.user.role === 'user' && (hour < 9 || hour > 17)) {
        return res.status(403).json({ message: 'Access only during working hours' });
    }
    next();
};

// --- Routes ---

// Register
app.post('/register', async (req, res) => {
        console.log(req.body);
const { username, password, role, department } = req.body

    

    if (!username || !password || !role) return res.status(400).json({ message: 'Missing required fields' });

    const [existingUser] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (existingUser.length > 0) return res.status(400).json({ message: 'Username already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
        'INSERT INTO users (username, password, role, department) VALUES (?, ?, ?, ?)',
        [username, hashedPassword, role, department]
    );

    res.status(201).json({ message: 'User registered successfully' });
});

// Login
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    const user = users[0];
    if (!user) return res.status(401).json({ message: 'Invalid username or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid username or password' });

    const token = jwt.sign(
        { id: user.id, role: user.role, department: user.department },
        SECRET_KEY,
        { expiresIn: '1h' }
    );

    res.json({ token });
});

// Protected route example
app.get(
    '/finance-admin-data',
    authMiddleware,
    roleMiddleware(['admin']),
    departmentMiddleware(['Finance']),
    customRulesMiddleware,
    (req, res) => {
        res.json({ message: 'Access granted to Finance Admin' });
    }
);

// Start server
app.listen(3000, () => console.log('Server running on port 3000'));
