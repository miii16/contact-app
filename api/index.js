const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(bodyParser.json());

// CREATE Contact
app.post("/contacts", async (req, res) => {
  const { name, phone, email } = req.body;
  try {
    const newContact = await prisma.contact.create({
      data: { name, phone, email }
    });
    res.json(newContact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// READ All Contacts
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

// UPDATE Contact
app.put("/contacts/:id", async (req, res) => {
  const { id } = req.params;
  const { name, phone, email } = req.body;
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

// DELETE Contact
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

module.exports = app;
