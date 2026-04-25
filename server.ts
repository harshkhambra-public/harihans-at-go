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

// In-memory data store for the architect prototype
const attendanceLogs: any[] = [
  { id: 1, userId: 'U101', name: 'Mock User', time: '09:12 AM', date: '2026-04-22', location: 'Office Front', status: 'On-Time', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100', lat: 29.3820, lng: 76.8291, security: 'TRUSTED', remarks: 'Standard entry' },
  { id: 2, userId: 'U102', name: 'Sarah Smith', time: '09:45 AM', date: '2026-04-22', location: 'Main Gate', status: 'Late', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100', lat: 28.6139, lng: 77.2090, security: 'LOCAL_BYPASS_DETECTED', remarks: 'Suspected GPS modification' },
];

let otpTable: Record<string, string> = {};
let config = { otpEnabled: true };

// API Routes
app.get("/api/admin/config", authenticate, (req: any, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'manager') return res.status(403).json({ error: "Forbidden" });
  res.json(config);
});

app.post("/api/admin/config/toggle-otp", authenticate, (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: "Access Denied: Admin role required to toggle OTP infrastructure" });
  config.otpEnabled = req.body.enabled;
  res.json(config);
});

app.post("/api/admin/request-otp", authenticate, (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: "Access Denied: Admin role required for OTP request" });
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpTable[req.user.email] = otp;
  console.log(`[SECURE_OTP_SERVICE] OTP for ${req.user.email}: ${otp}`);
  res.json({ success: true, message: "OTP sent to registered admin device/email (See terminal for demo)" });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  
  try {
    // Admin Mock
    if (email === "admin@attendly.com" && password === "admin123") {
      const token = jwt.sign({ email, role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({ token, user: { email, role: 'admin', name: 'System Admin' } });
    }

    // Manager Mock
    if (email === "manager@attendly.com" && password === "manager123") {
      const token = jwt.sign({ email, role: 'manager' }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({ token, user: { email, role: 'manager', name: 'Site Manager' } });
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
  const { latitude, longitude, photo, timestamp, type, locationName, status, security } = req.body;
  const userId = req.user.userId || "GUEST";
  const name = req.user.name || (req.user.role === 'admin' ? 'Admin' : 'User');

  const newLog = {
    id: Date.now(),
    userId,
    name,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: new Date().toISOString().split('T')[0],
    location: locationName || 'Unknown Site',
    status: status || 'On-Time',
    img: photo,
    lat: latitude,
    lng: longitude,
    type,
    security: security || 'TRUSTED'
  };

  attendanceLogs.unshift(newLog);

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

  res.json({ success: true, message: "Attendance captured successfully", log: newLog });
});

app.get("/api/attendance/admin", authenticate, async (req: any, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'manager') return res.status(403).json({ error: "Forbidden" });
  res.json(attendanceLogs);
});

app.patch("/api/attendance/update/:id", authenticate, async (req: any, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'manager') return res.status(403).json({ error: "Forbidden" });
  
  const { id } = req.params;
  const isSalaryChange = req.body.type === 'SALARY_CHANGE';

  // Manager CANNOT change salary
  if (isSalaryChange && req.user.role === 'manager') {
    return res.status(403).json({ error: "Access Denied: Managers cannot modify salary parameters." });
  }

  // Admin salary change logic with OTP
  if (isSalaryChange && req.user.role === 'admin' && config.otpEnabled) {
    const { otp } = req.body;
    if (!otp || otpTable[req.user.email] !== otp) {
      return res.status(401).json({ error: "Invalid OTP: Authorization required for salary sync." });
    }
    delete otpTable[req.user.email];
  }
  
  const index = attendanceLogs.findIndex(l => l.id === parseInt(id));
  
  // If it's a manager, strip everything except status and remarks to be safe
  const updateData = req.user.role === 'manager' 
    ? { status: req.body.status, remarks: req.body.remarks } 
    : req.body;

  if (index !== -1) {
    attendanceLogs[index] = { ...attendanceLogs[index], ...updateData };
    return res.json({ success: true, log: attendanceLogs[index] });
  }
  
  res.status(404).json({ error: "Log not found" });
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
