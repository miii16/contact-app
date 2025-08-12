const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

// ✅ Prisma singleton untuk serverless (Vercel)
let prisma;
if (!global.prisma) {
  global.prisma = new PrismaClient();
}
prisma = global.prisma;

const app = express();

// ✅ Middleware
app.use(cors());
app.use(bodyParser.json());

// ✅ Serve frontend static files
app.use(express.static(path.join(__dirname, "public")));

// ✅ CREATE Contact
app.post("/contacts", async (req, res) => {
  const { name, phone, email } = req.body;

  // Validasi input
  if (!name || !phone || !email) {
    return res.status(400).json({ error: "Semua field wajib diisi" });
  }
  if (!/^\d{8,15}$/.test(phone)) {
    return res.status(400).json({ error: "Nomor telepon harus 8-15 digit angka" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Format email tidak valid" });
  }

  try {
    const newContact = await prisma.contact.create({
      data: { name, phone, email }
    });
    res.json(newContact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ READ All Contacts
app.get("/contacts", async (req, res) => {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { id: "desc" }
    });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ UPDATE Contact
app.put("/contacts/:id", async (req, res) => {
  const { id } = req.params;
  const { name, phone, email } = req.body;

  if (!name || !phone || !email) {
    return res.status(400).json({ error: "Semua field wajib diisi" });
  }
  if (!/^\d{8,15}$/.test(phone)) {
    return res.status(400).json({ error: "Nomor telepon harus 8-15 digit angka" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Format email tidak valid" });
  }

  try {
    const updated = await prisma.contact.update({
      where: { id: Number(id) },
      data: { name, phone, email }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ DELETE Contact
app.delete("/contacts/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.contact.delete({
      where: { id: Number(id) }
    });
    res.json({ message: "Contact deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Handle all other routes → return index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ Jalankan server (PORT dari Vercel atau lokal)
const PORT = process.env.PORT || 3010;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
