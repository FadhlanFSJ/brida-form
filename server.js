const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── MySQL Connection ───────────────────────────────────────────────────────
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'suggestion_db',
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.log('⚠️  Server running without DB. Configure your .env to connect.');
  } else {
    console.log('✅ Connected to MySQL database.');
    createTable();
  }
});

// ─── Auto-create table & migrate if needed ─────────────────────────────────
function createTable() {
  const createSQL = `
    CREATE TABLE IF NOT EXISTS suggestions (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      name         VARCHAR(100)  NOT NULL,
      institution  VARCHAR(150)  NOT NULL,
      whatsapp     VARCHAR(20)   NOT NULL,
      program_2027 TEXT          NOT NULL,
      service      TEXT          NOT NULL,
      created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(createSQL, (err) => {
    if (err) { console.error('Error creating table:', err.message); return; }
    console.log('✅ Table "suggestions" ready.');

    // Auto-migrate: add new columns if upgrading from old schema
    const checkSQL = `
      SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'suggestions'
    `;
    db.query(checkSQL, (err, cols) => {
      if (err) return;
      const names = cols.map(c => c.COLUMN_NAME);
      if (!names.includes('program_2027')) {
        db.query("ALTER TABLE suggestions ADD COLUMN program_2027 TEXT NOT NULL DEFAULT '' AFTER whatsapp",
          () => console.log('✅ Column program_2027 added.'));
      }
      if (!names.includes('service')) {
        db.query("ALTER TABLE suggestions ADD COLUMN service TEXT NOT NULL DEFAULT '' AFTER program_2027",
          () => console.log('✅ Column service added.'));
      }
    });
  });
}

// ─── Routes ────────────────────────────────────────────────────────────────

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Submit suggestion
app.post('/api/submit', (req, res) => {
  const { name, institution, whatsapp, program_2027, service } = req.body;

  if (!name || !institution || !whatsapp || !program_2027 || !service) {
    return res.status(400).json({ success: false, message: 'Semua field wajib diisi.' });
  }

  const waClean = whatsapp.replace(/[\s\-\+]/g, '');
  if (!/^\d{8,15}$/.test(waClean)) {
    return res.status(400).json({ success: false, message: 'Nomor WhatsApp tidak valid.' });
  }

  const sql = 'INSERT INTO suggestions (name, institution, whatsapp, program_2027, service) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name.trim(), institution.trim(), whatsapp.trim(), program_2027.trim(), service.trim()], (err, result) => {
    if (err) {
      console.error('DB insert error:', err.message);
      return res.status(500).json({ success: false, message: 'Database error. Silahkan coba lagi.' });
    }
    res.json({ success: true, message: 'Kritik & Saran berhasil dikirim!', id: result.insertId });
  });
});

// Get all submissions
app.get('/api/submissions', (req, res) => {
  db.query('SELECT * FROM suggestions ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows });
  });
});

// ─── Start server ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
