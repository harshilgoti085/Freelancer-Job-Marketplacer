// jwt.js
require("dotenv").config();
const jwt = require("jsonwebtoken");

/**
 * Middleware to authenticate JWT from the Authorization header or cookies.
 * This is a more robust approach for modern web applications.
 */
const jwtAuthMiddleware = (req, res, next) => {
  // Check for the token in the Authorization header first.
  let token = req.headers.authorization;
  if (token && token.startsWith("Bearer ")) {
    token = token.slice(7, token.length); // Remove "Bearer " from the string.
  } else {
    // If not found in the header, fall back to checking cookies.
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ error: "Token not found" });
  }

  try { 
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info to the request.
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

/**
 * Function to generate a JWT.
 */
const generateToken = (user) => {
  const payload = {
    id: user._id,
    role: user.role, // Dynamic role (client or freelancer).
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
};

module.exports = { jwtAuthMiddleware, generateToken };
