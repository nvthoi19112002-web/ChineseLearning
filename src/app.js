const express = require('express');
const fs = require('fs');
const path = require('path');
const apiRoutes = require('./routes/api');

const app = express();
const distPath = path.join(__dirname, '..', 'dist');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

app.use('/api', apiRoutes);

app.get('*', (req, res) => {
  if (fs.existsSync(path.join(distPath, 'index.html'))) {
    return res.sendFile(path.join(distPath, 'index.html'));
  }
  res.status(404).json({ error: 'Not Found' });
});

module.exports = app;
