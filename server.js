const express = require('express');
const os = require('os');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const VERSION = process.env.APP_VERSION || 'v1.0.0';

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});


app.get('/ready', (req, res) => {
  res.status(200).json({
    status: 'ready',
    version: VERSION
  });
});


app.get('/', (req, res) => {
  res.json({
    message: 'Hello from Kubernetes! (UPDATED VERSION v2.0)',
    version: VERSION,
    hostname: os.hostname(),
    timestamp: new Date().toISOString(),
    headers: req.headers
  });
});


app.get('/info', (req, res) => {
  res.json({
    podName: os.hostname(),
    version: VERSION,
    cpuCount: os.cpus().length,
    totalMemory: os.totalmem(),
    freeMemory: os.freemem()
  });
});


app.get('/load', (req, res) => {
  const duration = parseInt(req.query.duration) || 1000;
  const start = Date.now();
  
  while (Date.now() - start < duration) {
    Math.sqrt(Math.random() * 10000);
  }
  
  res.json({
    message: `Load simulated for ${duration}ms`,
    duration
  });
});

app.listen(PORT, () => {
  console.log(`=================================`);
});