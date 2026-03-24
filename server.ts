import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Database Mock (Simple JSON file for persistence in this environment)
const DB_PATH = path.join(process.cwd(), "db.json");
const initDb = () => {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({
      users: [],
      opportunities: [
        {
          id: "1",
          title: "Frontend Developer Intern",
          company: "TechCorp",
          description: "Work on modern React applications.",
          eligibility: "Computer Science students",
          skills: ["React", "TypeScript", "Tailwind"],
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          location: "Remote",
          stipend: "$500/month",
          tags: ["Frontend", "Internship", "Remote"],
          authorId: "admin",
          createdAt: new Date().toISOString()
        },
        {
          id: "2",
          title: "AI Hackathon 2026",
          company: "GenAI Labs",
          description: "Build the future of AI in 48 hours.",
          eligibility: "Open to all students",
          skills: ["Python", "Machine Learning", "API"],
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          location: "On-site (Bangalore)",
          stipend: "Prizes up to $5000",
          tags: ["Hackathon", "AI", "Competition"],
          authorId: "admin",
          createdAt: new Date().toISOString()
        },
        {
          id: "3",
          title: "Product Design Intern",
          company: "CreativeFlow",
          description: "Design beautiful user experiences.",
          eligibility: "Design students",
          skills: ["Figma", "UI/UX", "Prototyping"],
          deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          location: "Remote",
          stipend: "$400/month",
          tags: ["Design", "Internship", "Remote"],
          authorId: "admin",
          createdAt: new Date().toISOString()
        },
        {
          id: "4",
          title: "Backend Engineer (Node.js)",
          company: "ScaleUp",
          description: "Scale our infrastructure to millions of users.",
          eligibility: "Final year students",
          skills: ["Node.js", "PostgreSQL", "Redis"],
          deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          location: "Hybrid (Mumbai)",
          stipend: "$800/month",
          tags: ["Backend", "Internship", "Hybrid"],
          authorId: "admin",
          createdAt: new Date().toISOString()
        }
      ],
      applications: [],
      bookmarks: []
    }, null, 2));
  }
};
initDb();

const getDb = () => JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
const saveDb = (data: any) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

async function startServer() {
  const app = express();
  const PORT = 3000;
  const JWT_SECRET = process.env.JWT_SECRET || "super-secret-opportune-x-key";

  app.use(cors());
  app.use(express.json());

  const upload = multer({ dest: "uploads/" });

  // --- Auth Routes ---
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name, role } = req.body;
    const db = getDb();
    if (db.users.find((u: any) => u.email === email)) {
      return res.status(400).json({ error: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: Math.random().toString(36).substr(2, 9), email, password: hashedPassword, name, role, skills: [], interests: [] };
    db.users.push(newUser);
    saveDb(db);
    const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET);
    res.json({ token, user: { id: newUser.id, email, name, role } });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const db = getDb();
    const user = db.users.find((u: any) => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  });

  // --- Opportunity Routes ---
  app.get("/api/opportunities", (req, res) => {
    const db = getDb();
    res.json(db.opportunities);
  });

  app.post("/api/opportunities", (req, res) => {
    const db = getDb();
    const newOp = { ...req.body, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    db.opportunities.push(newOp);
    saveDb(db);
    res.json(newOp);
  });

  // --- Application Routes ---
  app.post("/api/applications", (req, res) => {
    const db = getDb();
    const newApp = { ...req.body, id: Math.random().toString(36).substr(2, 9), status: "Applied", appliedAt: new Date().toISOString() };
    db.applications.push(newApp);
    saveDb(db);
    res.json(newApp);
  });

  app.get("/api/applications/:userId", (req, res) => {
    const db = getDb();
    const userApps = db.applications.filter((a: any) => a.userId === req.params.userId);
    res.json(userApps);
  });

  // --- Resume Upload & Parsing (Mock) ---
  app.post("/api/resume/upload", upload.single("resume"), (req, res) => {
    // In a real app, use pdf-parse here. For now, mock the result.
    res.json({
      text: "Mock parsed resume text with skills: React, Node.js, Python",
      skills: ["React", "Node.js", "Python"]
    });
  });

  // --- Google OAuth Callback (Mock for now) ---
  app.get("/auth/callback", (req, res) => {
    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Authentication successful. This window should close automatically.</p>
        </body>
      </html>
    `);
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
