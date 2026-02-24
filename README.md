# Suggestion Form — Node.js + MySQL

A clean suggestion form with full stack: Express backend + MySQL database + polished frontend.

---

## 📁 Project Structure

```
suggestion-form/
├── server.js          ← Express server & API routes
├── package.json
├── .env.example       ← Copy to .env and fill in DB credentials
├── schema.sql         ← Manual DB setup script (optional)
└── public/
    └── index.html     ← Frontend form page
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up MySQL database
Either run the schema manually:
```bash
mysql -u root -p < schema.sql
```
**Or** just start the server — it will auto-create the `suggestions` table on first run.

### 3. Configure environment
```bash
cp .env.example .env
```
Edit `.env` with your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=suggestion_db
PORT=3000
```

### 4. Start the server
```bash
node server.js
# or for auto-reload:
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 📡 API Endpoints

| Method | Path              | Description              |
|--------|-------------------|--------------------------|
| GET    | `/`               | Serve the form page      |
| POST   | `/api/submit`     | Submit a suggestion      |
| GET    | `/api/submissions`| List all submissions     |

### POST `/api/submit` — Request body (JSON)
```json
{
  "name": "Budi Santoso",
  "institution": "Universitas Indonesia",
  "whatsapp": "08123456789",
  "suggestion": "Your suggestion text here"
}
```

---

## 🗄️ Database Schema

```sql
CREATE TABLE suggestions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  institution VARCHAR(150)  NOT NULL,
  whatsapp    VARCHAR(20)   NOT NULL,
  suggestion  TEXT          NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 📦 Dependencies
- **express** — HTTP server & routing
- **mysql2** — MySQL client
- **body-parser** — Parse JSON & URL-encoded bodies
- **cors** — Cross-origin resource sharing
