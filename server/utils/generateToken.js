const jwt = require("jsonwebtoken");

/**
 * Generate a signed JWT and attach it to the response as an httpOnly cookie
 * @param {Object} res - Express response object
 * @param {string} userId - MongoDB user ID to encode in the token
 */
const generateToken = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "30d",
  });

  // Set secure httpOnly cookie to prevent XSS attacks
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
  });

  return token;
};

module.exports = generateToken;
