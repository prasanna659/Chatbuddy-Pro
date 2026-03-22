import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { AgentBrain } from './agent/brain.js';
import { initMemoryDB } from './agent/memory.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_here';

app.use(cors());
app.use(express.json());

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

let db;
async function initDB() {
  db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      trace TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);
  
  try {
    await db.exec(`ALTER TABLE messages ADD COLUMN trace TEXT;`);
  } catch (e) {
    // Column might already exist, ignore
  }
  
  await initMemoryDB(db); // Init Agent Local Memory
}
initDB();

const brain = new AgentBrain(db);

const rateLimitMap = new Map();
const rateLimiter = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
    next();
  } else {
    const data = rateLimitMap.get(ip);
    if (now > data.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
      next();
    } else if (data.count < 60) {
      data.count++;
      next();
    } else {
      res.status(429).json({ error: "Too many requests. Please try again in a minute." });
    }
  }
};
app.use(rateLimiter);

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (ex) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  try {
    const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) return res.status(400).json({ error: 'User already exists.' });
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const result = await db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);
    const token = jwt.sign({ id: result.lastID, name: name, email: email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({ token, user: { id: result.lastID, name, email } });
  } catch (error) {
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(400).json({ error: 'Invalid email or password.' });
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid email or password.' });
    
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Server error during login' });
  }
});

app.get('/api/profile', authMiddleware, async (req, res) => {
  try {
    const user = await db.get('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id]);
    const stats = await db.get('SELECT COUNT(*) as msgCount FROM messages WHERE user_id = ?', [req.user.id]);
    res.json({ ...user, msgCount: stats.msgCount });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

app.get('/api/history', authMiddleware, async (req, res) => {
  try {
    const messages = await db.all('SELECT role, content, trace FROM messages WHERE user_id = ? ORDER BY id ASC', [req.user.id]);
    const formatted = messages.map(m => ({
      role: m.role,
      content: m.content,
      trace: m.trace ? JSON.parse(m.trace) : []
    }));
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

app.delete('/api/history', authMiddleware, async (req, res) => {
  try {
    await db.run('DELETE FROM messages WHERE user_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

// Chat Endpoint powered strictly by internal local JS logic (AgentBrain)
app.post('/api/chat', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    let { messages, agentMode, secretMode, isProMode } = req.body;
    
    if (typeof messages === 'string') {
        messages = JSON.parse(messages);
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array cannot be empty." });
    }

    const userMsg = messages[messages.length - 1];
    const userMsgContent = userMsg.content;
    const userImage = userMsg.image;
    
    // Save user message
    await db.run('INSERT INTO messages (user_id, role, content) VALUES (?, ?, ?)', [req.user.id, 'user', userMsgContent]);

    // Make sure db is passed locally directly without constructor issues
    brain.db = db;
    
    // Process using Agent
    let generatedReply;
    let traceData = [];
    
    if (agentMode) {
      // Use full intelligence mode
      const output = await brain.processInput(req.user.id, userMsgContent, userImage, secretMode, isProMode);
      generatedReply = output.response;
      traceData = output.trace;
    } else {
      // Basic response if Agent Mode is off
      generatedReply = "I am Chatbuddy. (Agent Mode is currently OFF). Switch it on to see my internal thinking and task execution capabilities!";
      traceData = [];
    }

    const botObj = { role: "assistant", content: generatedReply, trace: traceData };

    // Save bot reply
    await db.run('INSERT INTO messages (user_id, role, content, trace) VALUES (?, ?, ?, ?)', [req.user.id, 'assistant', generatedReply, JSON.stringify(traceData)]);

    res.json({ reply: botObj });

  } catch (error) {
    console.error("Local Agent Error:", error.message);
    res.status(500).json({
      error: "Agent encountered a critical fault.",
      details: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`Backend server running locally on http://localhost:${port} with internal Agent mode active.`);
});
