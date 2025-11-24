require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const userRoutes = require('./routes/users');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/users', userRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'User service is running' });
});

// DB connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/user-service';
mongoose
  .connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('Error connecting to MongoDB:', err.message));

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`User service listening on port ${PORT}`);
});