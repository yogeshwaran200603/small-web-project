const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const PORT = process.env.PORT || 3000;
const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
const CLIENTS_FILE = path.join(DATA_DIR, 'clients.json');

function ensureData() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(CLIENTS_FILE)) fs.writeFileSync(CLIENTS_FILE, '[]', 'utf8');
}

function readClients() {
  ensureData();
  const raw = fs.readFileSync(CLIENTS_FILE, 'utf8');
  return JSON.parse(raw || '[]');
}

function writeClients(list) {
  ensureData();
  fs.writeFileSync(CLIENTS_FILE, JSON.stringify(list, null, 2), 'utf8');
}

// Admin credentials (as requested)
const ADMIN_USER = 'dcoadmin2025';
const ADMIN_PASS = 'dco2025';

// Simple in-memory token store
const tokens = new Map();

app.post('/api/submit-client', (req, res) => {
  const { name, number, type } = req.body;
  if (!name || !number) return res.status(400).json({ error: 'Missing name or number' });
  const clients = readClients();
  const newClient = {
    id: uuidv4(),
    name,
    number,
    type: type || 'Unknown',
    emi: req.body.emi || '',
    upi: req.body.upi || '',
    createdAt: Date.now(),
    notes: req.body.notes || ''
  };
  clients.unshift(newClient);
  writeClients(clients);
  res.json({ success: true, message: 'Submitted', client: newClient });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = uuidv4();
    tokens.set(token, { user: username, created: Date.now() });
    return res.json({ success: true, token });
  }
  return res.status(401).json({ success: false, error: 'Invalid credentials' });
});

function authMiddleware(req, res, next) {
  const token = req.headers['x-admin-token'] || req.query.token;
  if (token && tokens.has(token)) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}

app.get('/api/admin/clients', authMiddleware, (req, res) => {
  const clients = readClients();
  res.json({ success: true, clients });
});

app.post('/api/admin/add-client', authMiddleware, (req, res) => {
  const { name, number, type, emi, upi } = req.body;
  if (!name || !number) return res.status(400).json({ error: 'Missing name or number' });
  const clients = readClients();
  const client = { id: uuidv4(), name, number, type, emi, upi, createdAt: Date.now(), notes: '' };
  clients.unshift(client);
  writeClients(clients);
  res.json({ success: true, client });
});

app.put('/api/admin/client/:id', authMiddleware, (req, res) => {
  const id = req.params.id;
  const clients = readClients();
  const idx = clients.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Client not found' });
  const updated = Object.assign(clients[idx], req.body);
  clients[idx] = updated;
  writeClients(clients);
  res.json({ success: true, client: updated });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
