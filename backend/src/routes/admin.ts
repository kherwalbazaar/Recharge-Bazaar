import express from "express"
import bcrypt from "bcryptjs"
import pool from "../db/connection"
import { verifyToken, requireRole, type AuthRequest } from "../middleware/auth"

const router = express.Router()

// Get all distributors under master distributor
router.get("/distributors", verifyToken, requireRole(["master_distributor"]), async (req: AuthRequest, res) => {
  try {
    const masterDistributorId = req.userId!

    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.phone, u.status, u.created_at,
              COUNT(DISTINCT r.user_id) as total_retailers,
              COUNT(r.id) as total_recharges,
              SUM(CASE WHEN r.status = 'success' THEN r.amount ELSE 0 END) as total_volume
       FROM users u
       LEFT JOIN users retailers ON retailers.parent_id = u.id AND retailers.role = 'retailer'
       LEFT JOIN recharges r ON retailers.id = r.user_id
       WHERE u.parent_id = $1 AND u.role = 'distributor'
       GROUP BY u.id
       ORDER BY u.created_at DESC`,
      [masterDistributorId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch distributors" })
  }
})

// Create new distributor
router.post("/distributors", verifyToken, requireRole(["master_distributor"]), async (req: AuthRequest, res) => {
  try {
    const { name, email, phone, password } = req.body
    const masterDistributorId = req.userId!

    // Validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: "All fields required" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role, parent_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, role`,
      [name, email, phone, hashedPassword, "distributor", masterDistributorId],
    )

    await pool.query("INSERT INTO wallet (user_id) VALUES ($1)", [result.rows[0].id])

    res.status(201).json(result.rows[0])
  } catch (error: any) {
    console.error(error)
    if (error.code === "23505") {
      return res.status(409).json({ error: "Email already exists" })
    }
    res.status(500).json({ error: "Failed to create distributor" })
  }
})

// Update user status
router.patch(
  "/users/:userId/status",
  verifyToken,
  requireRole(["master_distributor"]),
  async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params
      const { status } = req.body
      const masterDistributorId = req.userId!

      if (!["active", "inactive", "suspended"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" })
      }

      // Verify user belongs to master distributor
      const userResult = await pool.query(
        `SELECT u.id FROM users u
       WHERE u.id = $1 AND (u.parent_id = $2 OR u.id = $2)`,
        [userId, masterDistributorId],
      )

      if (userResult.rows.length === 0) {
        return res.status(403).json({ error: "Not authorized" })
      }

      const result = await pool.query("UPDATE users SET status = $1 WHERE id = $2 RETURNING id, status, name", [
        status,
        userId,
      ])

      res.json(result.rows[0])
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: "Failed to update status" })
    }
  },
)

// Get system-wide analytics
router.get("/analytics", verifyToken, requireRole(["master_distributor"]), async (req: AuthRequest, res) => {
  try {
    const masterDistributorId = req.userId!

    const result = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM users WHERE parent_id = $1 AND role = 'distributor') as total_distributors,
        (SELECT COUNT(*) FROM users WHERE parent_id IN (
          SELECT id FROM users WHERE parent_id = $1 AND role = 'distributor'
        ) AND role = 'retailer') as total_retailers,
        (SELECT COUNT(*) FROM recharges WHERE user_id IN (
          SELECT id FROM users WHERE parent_id IN (
            SELECT id FROM users WHERE parent_id = $1 AND role = 'distributor'
          )
        ) AND status = 'success') as total_recharges,
        (SELECT SUM(amount) FROM recharges WHERE user_id IN (
          SELECT id FROM users WHERE parent_id IN (
            SELECT id FROM users WHERE parent_id = $1 AND role = 'distributor'
          )
        ) AND status = 'success') as total_volume`,
      [masterDistributorId],
    )

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch analytics" })
  }
})

// Get recharge volume by operator
router.get("/analytics/operators", verifyToken, requireRole(["master_distributor"]), async (req: AuthRequest, res) => {
  try {
    const masterDistributorId = req.userId!

    const result = await pool.query(
      `SELECT o.name, COUNT(r.id) as count, SUM(r.amount) as volume
       FROM recharges r
       JOIN plans p ON r.plan_id = p.id
       JOIN operators o ON p.operator_id = o.id
       WHERE r.user_id IN (
         SELECT id FROM users WHERE parent_id IN (
           SELECT id FROM users WHERE parent_id = $1 AND role = 'distributor'
         )
       ) AND r.status = 'success'
       GROUP BY o.id, o.name
       ORDER BY volume DESC`,
      [masterDistributorId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch operator analytics" })
  }
})

export default router
