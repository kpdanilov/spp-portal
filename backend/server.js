require('dotenv').config();
const express = require('express');
const cors = require('cors');
const projectRoutes = require('./routes/projects');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Proste endpointy zdrowia i statusu
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Rejestrujemy routy dla projektów
app.use('/api/projects', projectRoutes);

app.listen(PORT, () => {
    console.log(`Serwer SSP-Portal nasłuchuje na porcie ${PORT}`);
});
