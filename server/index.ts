import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";

// Proxy for External API
const EXTERNAL_API = "https://json-api.uz/api/project/chizmachilik/materials";

// Mock Database
let users = [
  { id: 1, username: "fn47-7-oyga-o'tadimi?", password: "fn47-7-oyga-o'tadimi?", type: "admin" }
];

let resurslar = [
  { id: 1, name: "Birinchi Resurs", description: "Bu birinchi test resursi" }
];

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // External API Proxy
  app.get("/api/proxy/materials", async (req, res) => {
    try {
      console.log('Fetching from External API:', EXTERNAL_API);
      const response = await fetch(EXTERNAL_API);
      const data = await response.json();
      console.log('Successfully fetched data. Items count:', data.data?.length);
      res.json(data);
    } catch (err) {
      console.error('Proxy Error:', err);
      res.status(500).json({ message: "Tashqi API bilan bog'lanishda xatolik", error: String(err) });
    }
  });

  app.post("/api/proxy/materials", async (req, res) => {
    try {
      const response = await fetch(EXTERNAL_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body)
      });
      const data = await response.json();
      res.status(response.status).json(data);
    } catch (err) {
      res.status(500).json({ message: "Yuborishda xatolik" });
    }
  });

  app.put("/api/proxy/materials/:id", async (req, res) => {
    try {
      const response = await fetch(`${EXTERNAL_API}/${req.params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body)
      });
      const data = await response.json();
      res.status(response.status).json(data);
    } catch (err) {
      res.status(500).json({ message: "Yangilashda xatolik" });
    }
  });

  app.delete("/api/proxy/materials/:id", async (req, res) => {
    try {
      const response = await fetch(`${EXTERNAL_API}/${req.params.id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      res.status(response.status).json(data);
    } catch (err) {
      res.status(500).json({ message: "O'chirishda xatolik" });
    }
  });

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { username, password } = req.body;
    if (users.find(u => u.username === username)) {
      return res.status(400).json({ message: "Bu foydalanuvchi mavjud" });
    }
    const newUser = { id: users.length + 1, username, password, type: "user" };
    users.push(newUser);
    res.json({ message: "Muvaffaqiyatli ro'yxatdan o'tdingiz", user: { id: newUser.id, username, type: newUser.type } });
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
      return res.status(401).json({ message: "Login yoki parol noto'g'ri" });
    }
    res.json({
      accessToken: "mock-access-token-" + user.id,
      refreshToken: "mock-refresh-token-" + user.id,
      user: { id: user.id, username: user.username, type: user.type }
    });
  });

  app.post("/api/auth/refresh-token", (req, res) => {
    const { refresh_token } = req.body;
    if (!refresh_token) return res.status(401).json({ message: "Token topilmadi" });
    res.json({ accessToken: "new-mock-access-token" });
  });

  app.post("/api/auth/get-user", (req, res) => {
    const { access_token } = req.body;
    if (!access_token) return res.status(401).json({ message: "Token topilmadi" });
    const userId = parseInt(access_token.split("-").pop() || "1");
    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
    res.json({ id: user.id, username: user.username, type: user.type });
  });

  // Resource Routes
  app.get("/api/resurs", (req, res) => {
    res.json(resurslar);
  });

  app.get("/api/resurs/:id", (req, res) => {
    const item = resurslar.find(r => r.id === parseInt(req.params.id));
    if (!item) return res.status(404).json({ message: "Resurs topilmadi" });
    res.json(item);
  });

  app.post("/api/resurs", (req, res) => {
    const newItem = { id: resurslar.length + 1, ...req.body };
    resurslar.push(newItem);
    res.json(newItem);
  });

  app.put("/api/resurs/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = resurslar.findIndex(r => r.id === id);
    if (index === -1) return res.status(404).json({ message: "Resurs topilmadi" });
    resurslar[index] = { id, ...req.body };
    res.json(resurslar[index]);
  });

  app.patch("/api/resurs/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = resurslar.findIndex(r => r.id === id);
    if (index === -1) return res.status(404).json({ message: "Resurs topilmadi" });
    resurslar[index] = { ...resurslar[index], ...req.body };
    res.json(resurslar[index]);
  });

  app.delete("/api/resurs/:id", (req, res) => {
    const id = parseInt(req.params.id);
    resurslar = resurslar.filter(r => r.id !== id);
    res.json({ message: "Muvaffaqiyatli o'chirildi" });
  });

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  return app;
}
