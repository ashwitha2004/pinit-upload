const express = require('express');
const cors = require('cors');
const uploadRoutes = require('./routes/upload');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.use('/api/upload', uploadRoutes);

// Start server
app.listen(PORT, () => {
  console.log("Server running at http://localhost:5000");
});
