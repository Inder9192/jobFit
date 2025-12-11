import User from "../Models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Create JWT
const token = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Signup
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (await User.findOne({ email }))
      return res.status(400).json({ message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);

    await User.create({ name, email, password: hashed });

    res.json({ message: "User created successfully" });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid email or password" });

    res.json({ token: token(user._id)});
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Get logged-in user
export const getMe = async (req, res) => {
  res.json(req.user);
};
