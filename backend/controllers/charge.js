const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const db = require('../config/db'); 

async function uploadCSV(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const filePath = path.join(process.cwd(), req.file.path);
  const rows = [];

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => rows.push(row))
    .on('end', async () => {
      try {
        for (const r of rows) {
          if (r.client_name && r.email && r.identification && r.address && r.phone) {
            await db.query(
              'INSERT INTO clients (client_name, email, identification, address, phone) VALUES (?, ?, ?, ?, ?)',
              [c.client_name, c.email, c.identification, c.address, c.phone]
            );
          }

          if (r.trans_date && r.amount && r.state && r.trans_type) {
            await db.query(
              'INSERT INTO transactions (trans_date, amount, state, trans_type) VALUES (?, ?, ?, ?)',
              [t.trans_date, t.amount, t.state, t.trans_type]
            );
          }

          if (r.platform) {
            await db.query(
              'INSERT INTO platform (platform_name) VALUES (?)',
              [p.platform_name]
            );
          }

          if (r.bills) {
            await db.query(
              `INSERT INTO bills
                (bill_id, client_id, trans_date, amount, state, trans_type, invoiced_id, amount_pay)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
              [b.bill_id, b.client_id, b.trans_date, b.amount, b.state, b.trans_type, b.invoiced_id, b.amount_pay]
            );
          }
        }
        fs.unlinkSync(filePath);
        res.json({ message: 'Data uploaded', total: rows.length });
      } catch (err) {
        console.error('Error inserting data:', err.message);
        res.status(500).json({ message: 'Error inserting data', error: err.message });
      }
    })
    .on('error', (err) => {
      console.error('Error reading CSV:', err.message);
      res.status(500).json({ message: 'Error leyendo archivo', error: err.message });
    });
}

module.exports = { uploadCSV };
