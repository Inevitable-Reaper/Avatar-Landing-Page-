const bcrypt = require("bcrypt");
const pool = require("../db/db");
const jwt = require("jsonwebtoken");

exports.register = async (request, response) => {
  try {
    const { name, email, phone, username, password } = request.body;
    if (!name || !email || !phone || !username || !password) {
      return response.status(400).json({
        message: "All fields are required",
      });
    }
    const exists = await pool.query(
      "SELECT id FROM users WHERE email=$1 OR username=$2",
      [email, username]
    );
    if (exists.rows.length > 0) {
      return response.status(400).json({
        message: "Email or Username already exists",
      });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    await pool.query(
      `INSERT INTO users (name, email, phone, username, password, role)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [name, email, phone, username, hashPassword, "user"]
    );
    response.status(201).json({
      message: "Registration Successful",
    });
  } catch (error) {
    console.error(error);
    response.status(500).json({
      message: "Server Error",
    });
  }
};

exports.login = async (request, response) => {
  try {
    const { username, password } = request.body;
    const user = await pool.query(
      "SELECT * FROM users WHERE username = $1",
      [username]
    );
    if (!user.rows.length) {
      return response.status(400).json({
        message: "User not found",
      });
    }
    const validPassword = await bcrypt.compare(
      password,
      user.rows[0].password
    );
    if (!validPassword) {
      return response.status(400).json({
        message: "Invalid Credentials",
      });
    }
    const token = jwt.sign(
      {
        id: user.rows[0].id,
        email: user.rows[0].email,
        role: user.rows[0].role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    response.json({ token });
  } catch (error) {
    console.error(error);
    response.status(500).json({ message: "Server error" });
  }
};
