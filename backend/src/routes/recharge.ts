import express from "express"
import pool from "../db/connection"
import { verifyToken, type AuthRequest } from "../middleware/auth"

const router = express.Router()

// Get all active plans
router.get("/plans", async (req, res) => {
  try {
    const operatorId = req.query.operator
    let query = `
      SELECT p.*, o.name as operator_name, o.code as operator_code
      FROM plans p
      JOIN operators o ON p.operator_id = o.id
      WHERE p.is_active = true
    `
    const params: any[] = []

    if (operatorId) {
      query += ` AND p.operator_id = $1`
      params.push(operatorId)
    }

    query += ` ORDER BY o.name, p.price`

    const result = await pool.query(query, params)
    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch plans" })
  }
})

// Initiate recharge
router.post("/initiate", verifyToken, async (req: AuthRequest, res) => {
  try {
    const { planId, phoneNumber } = req.body
    const userId = req.userId!

    // Validation
    if (!planId || !phoneNumber) {
      return res.status(400).json({ error: "Plan and phone number required" })
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({ error: "Invalid phone number" })
    }

    // Fetch plan details
    const planResult = await pool.query("SELECT * FROM plans WHERE id = $1 AND is_active = true", [planId])
    if (planResult.rows.length === 0) {
      return res.status(404).json({ error: "Plan not found" })
    }

    const plan = planResult.rows[0]
    const amount = plan.price

    // Check wallet balance
    const walletResult = await pool.query("SELECT balance FROM wallet WHERE user_id = $1", [userId])
    if (!walletResult.rows[0] || walletResult.rows[0].balance < amount) {
      return res.status(400).json({ error: "Insufficient wallet balance" })
    }

    // Create recharge record
    const rechargeResult = await pool.query(
      `INSERT INTO recharges (user_id, plan_id, phone_number, amount, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, user_id, plan_id, phone_number, amount, status, created_at`,
      [userId, planId, phoneNumber, amount, "success"],
    )

    const recharge = rechargeResult.rows[0]

    // Debit wallet
    await pool.query("UPDATE wallet SET balance = balance - $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2", [
      amount,
      userId,
    ])

    // Record transaction
    await pool.query(
      `INSERT INTO wallet_transactions (user_id, type, amount, description)
       VALUES ($1, $2, $3, $4)`,
      [userId, "debit", amount, `Recharge for ${phoneNumber} - ${plan.name}`],
    )

    // Handle commission for parent user (distributor)
    const userResult = await pool.query("SELECT parent_id, role FROM users WHERE id = $1", [userId])
    const user = userResult.rows[0]

    if (user.parent_id) {
      const commissionRate = user.role === "retailer" ? 2.5 : 1.5
      const commissionAmount = (amount * commissionRate) / 100

      // Record commission
      await pool.query(
        `INSERT INTO commissions (user_id, recharge_id, commission_rate, commission_amount, status)
         VALUES ($1, $2, $3, $4, $5)`,
        [user.parent_id, recharge.id, commissionRate, commissionAmount, "pending"],
      )

      // Credit parent wallet
      await pool.query("UPDATE wallet SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2", [
        commissionAmount,
        user.parent_id,
      ])

      // Record parent transaction
      await pool.query(
        `INSERT INTO wallet_transactions (user_id, type, amount, description)
         VALUES ($1, $2, $3, $4)`,
        [user.parent_id, "credit", commissionAmount, `Commission from recharge by ${phoneNumber}`],
      )
    }

    res.status(201).json({
      id: recharge.id,
      phone_number: recharge.phone_number,
      amount: recharge.amount,
      status: recharge.status,
      created_at: recharge.created_at,
      plan: plan,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Recharge initiation failed" })
  }
})

// Get recharge history
router.get("/history", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!
    const limit = Math.min(Number.parseInt(req.query.limit as string) || 50, 100)

    const result = await pool.query(
      `SELECT r.*, p.name as plan_name, p.validity_days, o.name as operator_name
       FROM recharges r
       JOIN plans p ON r.plan_id = p.id
       JOIN operators o ON p.operator_id = o.id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2`,
      [userId, limit],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch history" })
  }
})

// Get recharge statistics
router.get("/stats", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!

    const result = await pool.query(
      `SELECT
        COUNT(*) as total_recharges,
        SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successful_recharges,
        SUM(CASE WHEN status = 'success' THEN amount ELSE 0 END) as total_amount,
        AVG(CASE WHEN status = 'success' THEN amount ELSE NULL END) as average_recharge
       FROM recharges
       WHERE user_id = $1`,
      [userId],
    )

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch statistics" })
  }
})

export default router
