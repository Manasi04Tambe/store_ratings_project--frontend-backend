// app.js - Main entry point
const express = require('express');
const sequelize = require('./db');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const ownerRoutes = require('./routes/owner');
const authMiddleware = require('./middleware/auth');
const roleMiddleware = require('./middleware/role');
const cors = require("cors");

// Import models to ensure associations are loaded
require('./models/index');

const app = express();
app.use(express.json());

// ✅ Allow frontend (5173) to talk to backend (9000)
app.use(cors({
  origin: "http://localhost:5173",  // your frontend URL
  credentials: true                 // allow cookies/auth headers if needed
}));


// Routes
app.use('/auth', authRoutes);
app.use('/admin', authMiddleware, roleMiddleware('admin'), adminRoutes);
app.use('/user', authMiddleware, roleMiddleware('user'), userRoutes);
app.use('/owner', authMiddleware, roleMiddleware('owner'), ownerRoutes);

// Default route
app.get('/', (req, res) => res.send('Rating System API'));

// Sync database and start server
const PORT = process.env.PORT || 3001;
console.log('Starting server setup...');
console.log('PORT:', PORT);

sequelize.sync({ force: false }).then(() => {
  console.log('Database synced successfully');

  try {
    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log('Server is ready to accept connections');
    });

    server.on('error', (err) => {
      console.error('Server error:', err);
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use`);
      }
    });

    server.on('listening', () => {
      console.log('Server is listening on port', server.address().port);
    });

  } catch (err) {
    console.error('Failed to start server:', err);
  }

}).catch(err => {
  console.error('Database sync error:', err);
  process.exit(1);
});