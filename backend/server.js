require('dotenv').config();

const express = require('express');
const connectDB = require('./db');
const clientRoutes = require('./Route/clientRoute');
const freelancerRoutes = require('./Route/freelancerRoute');
const adminRoutes = require('./Route/adminRoute'); // ✅ Added admin route
const cors = require("cors");
const cookieParser = require("cookie-parser"); 

const app = express();

app.use(cors({
  origin: "http://localhost:5173", // ✅ Your frontend
  credentials: true               // ✅ Allow cookies
}));

app.use(cookieParser());
app.use(express.json());

connectDB();

// Routes
app.use('/api/clients', clientRoutes);
app.use('/api/freelancers', freelancerRoutes);
app.use('/api/admin', adminRoutes); // ✅ Mount admin routes

const port = process.env.PORT || 7000;

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});
