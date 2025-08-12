require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');

const clientRoutes = require('./routes/clients');
const chargeRoutes = require('./routes/charge');
const transactionsRoutes = require('./routes/transaction');


const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors({
  origin: 'http://localhost:5500', 
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(session({
  secret: process.env.SESSION_SECRET || 'defaultsecret',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } 
}));



app.use('/clients', clientRoutes);
app.use('/charge', chargeRoutes);
app.use('/transactions', transactionsRoutes);


app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
