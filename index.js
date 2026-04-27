const express = require('express');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Konfigurasi Database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// ENDPOINT UTAMA: Top 3 Peminjam
app.get('/api/loans/top-borrowers', async (req, res) => {
  try {
    const query = `
      SELECT 
        m.id, 
        m.name, 
        m.email,
        COUNT(l.id)::integer AS total_peminjaman,
        MAX(l.loan_date) AS pinjaman_terakhir,
        (
          SELECT b.title 
          FROM loans l2 
          JOIN books b ON l2.book_id = b.id 
          WHERE l2.member_id = m.id 
          GROUP BY b.title 
          ORDER BY COUNT(*) DESC, b.title ASC 
          LIMIT 1
        ) AS buku_favorit
      FROM members m
      JOIN loans l ON m.id = l.member_id
      GROUP BY m.id
      ORDER BY total_peminjaman DESC
      LIMIT 3;
    `;

    const result = await pool.query(query);
    res.json({
      status: "success",
      message: "Top 3 Peminjam berhasil diambil",
      data: result.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Terjadi kesalahan pada server" });
  }
});

app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`);
});

module.exports = app; 