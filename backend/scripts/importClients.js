require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const csv = require('csv-parser');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();


const upload = multer({ dest: 'uploads/' });


app.post('/upload-clients', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file was sent' });
  }

  const filePath = path.join(__dirname, req.file.path);

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    const clients = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        if (row.client_name && row.email && row.identification && row.address && row.phone) {
          clients.push(row);
        } else {
          console.log('Invalid row, will be skipped:', row);
        }
      })
      .on('end', async () => {
        console.log(`CSV read. Will be processed. ${clients.length} clients...`);

        for (const c of clients) {
          try {
            await connection.execute(
              'INSERT INTO clients (client_name, email, identification, address, phone) VALUES (?, ?, ?, ?, ?)',
              [c.client_name, c.email, c.identification, c.address, c.phone]
            );
            console.log(`Client ${c.client_name} added`);
          } catch (error) {
            console.error(`Error adding patient ${c.client_name}:`, error.message);
          }
        }

        await connection.end();
        fs.unlinkSync(filePath);
        res.json({ message: 'Loading finished', total: clients.length });
      });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error processing file' });
  }
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
