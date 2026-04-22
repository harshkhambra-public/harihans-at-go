import express from "express";
import axios from "axios";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || "attendly-secret-key-2026";
const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;

app.use(express.json({ limit: '10mb' }));

// Middleware to authenticate JWT
const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// API Routes
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  
  // Admin Mock
  if (email === "admin@attendly.com" && password === "admin123") {
    const token = jwt.sign({ email, role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
    return res.json({ token, user: { email, role: 'admin', name: 'System Admin' } });
  }
  
  // User Mock
  if (email === "user@attendly.com" && password === "user123") {
    const token = jwt.sign({ email, userId: 'U101', role: 'user' }, JWT_SECRET, { expiresIn: '1d' });
    return res.json({ token, user: { email, role: 'user', name: 'Mock User', userId: 'U101' } });
  }

  res.status(401).json({ error: "Invalid credentials" });
});

app.post("/api/attendance/mark", authenticate, async (req: any, res) => {
  const { latitude, longitude, photo, timestamp } = req.body;
  const userId = req.user.userId || "GUEST";

  if (GOOGLE_SCRIPT_URL) {
    try {
      await axios.post(GOOGLE_SCRIPT_URL, {
        action: 'MARK_ATTENDANCE',
        payload: { userId, latitude, longitude, photoUrl: photo, timestamp }
      });
    } catch (e) {
      console.error("Failed to sync with Google Sheets", e);
    }
  }

  res.json({ success: true, message: "Attendance captured successfully" });
});

app.get("/api/attendance/admin", authenticate, (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
  
  const data = [
    { id: 1, name: 'John Doe', time: '09:12 AM', date: '2026-04-22', location: 'Office Front', status: 'On-Time', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
    { id: 2, name: 'Sarah Smith', time: '09:45 AM', date: '2026-04-22', location: 'Main Gate', status: 'Late', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
  ];
  
  res.json(data);
});

export default app;
export { app };
