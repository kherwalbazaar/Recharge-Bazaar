import express from "express"
import bcrypt from "bcryptjs"
import pool from "../db/connection"
import { generateTokens, decodeToken } from "../utils/jwt"
import { verifyRefreshToken, type AuthRequest } from "../middleware/auth"

const router = express.Router()

// Input validation helper
const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const validatePhone = (phone: string) => /^[0-9]{10}$/.test(phone)

router.post("/register", async (req, res) => {
  try {
    const { email, password, phone, name, role } = req.body

    // Validation
    if (!email || !password || !phone || !name) {
      return res.status(400).json({ error: "All fields are required" })
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" })
    }

    if (!validatePhone(phone)) {
      return res.status(400).json({ error: "Phone must be 10 digits" })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" })
    }

    if (!["retailer", "distributor", "master_distributor"].includes(role || "")) {
      return res.status(400).json({ error: "Invalid role" })
    }

    // Check if user exists
    const existingUser = await pool.query("SELECT id FROM users WHERE email = $1", [email])
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: "Email already registered" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await pool.query(
      "INSERT INTO users (email, password_hash, phone, name, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role, name",
      [email, hashedPassword, phone, name, role || "retailer"],
    )

    // Create wallet for new user
    await pool.query("INSERT INTO wallet (user_id, balance) VALUES ($1, 0)", [result.rows[0].id])

    const { accessToken, refreshToken } = generateTokens(result.rows[0].id, result.rows[0].role)

    res.status(201).json({
      accessToken,
      refreshToken,
      user: {
        id: result.rows[0].id,
        email: result.rows[0].email,
        name: result.rows[0].name,
        role: result.rows[0].role,
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Registration failed" })
  }
})

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" })
    }

    const result = await pool.query("SELECT * FROM users WHERE email = $1 AND status = $2", [email, "active"])
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const user = result.rows[0]
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const { accessToken, refreshToken } = generateTokens(user.id, user.role)

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Login failed" })
  }
})

router.post("/refresh", verifyRefreshToken, (req: AuthRequest, res) => {
  try {
    const { accessToken, refreshToken } = generateTokens(req.userId!, req.userRole!)

    res.json({
      accessToken,
      refreshToken,
    })
  } catch (error) {
    res.status(500).json({ error: "Token refresh failed" })
  }
})

router.post("/logout", (req, res) => {
  // Client-side token cleanup is sufficient for this implementation
  res.json({ message: "Logged out successfully" })
})

router.get("/me", async (req: AuthRequest, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]
    if (!token) {
      return res.status(401).json({ error: "No token provided" })
    }

    const decoded = decodeToken(token)
    if (!decoded || typeof decoded === "string") {
      return res.status(401).json({ error: "Invalid token" })
    }

    const result = await pool.query("SELECT id, email, name, role, phone FROM users WHERE id = $1", [
      (decoded as any).userId,
    ])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json(result.rows[0])
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user" })
  }
})

export default router
