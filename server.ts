import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";
import axios from "axios";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "attendly-secret-key-2026";
const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;

app.use(express.json({ limit: '10mb' }));

// Middleware to authenticate JWT
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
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
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  
  // In a real app, you'd fetch user from Google Sheets via script URL
  // For this architect prototype, we'll implement a mock check but structure it for the Script
  try {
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
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/attendance/mark", authenticate, async (req: any, res) => {
  const { latitude, longitude, photo, timestamp, type, locationName } = req.body;
  const userId = req.user.userId || "GUEST";

  console.log(`Attendance marked for ${userId} at ${latitude}, ${longitude} (${type})`);

  if (GOOGLE_SCRIPT_URL) {
    try {
      await axios.post(GOOGLE_SCRIPT_URL, {
        action: 'MARK_ATTENDANCE',
        payload: { userId, latitude, longitude, photoUrl: photo, timestamp, type, locationName }
      });
    } catch (e) {
      console.error("Failed to sync with Google Sheets", e);
    }
  }

  res.json({ success: true, message: "Attendance captured successfully" });
});

app.get("/api/attendance/admin", authenticate, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
  
  // Mock data for immediate preview
  const data = [
    { id: 1, name: 'John Doe', time: '09:12 AM', date: '2026-04-22', location: 'Office Front', status: 'On-Time', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
    { id: 2, name: 'Sarah Smith', time: '09:45 AM', date: '2026-04-22', location: 'Main Gate', status: 'Late', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
  ];
  
  res.json(data);
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Attendly Server running at http://localhost:${PORT}`);
  });
}

startServer();
