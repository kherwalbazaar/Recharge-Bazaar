import express from "express"
import pool from "../db/connection"
import { verifyToken, type AuthRequest } from "../middleware/auth"

const router = express.Router()

// Get daily recharge statistics
router.get("/recharges/daily", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!
    const days = Math.min(Number.parseInt(req.query.days as string) || 30, 90)

    const result = await pool.query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successful,
        SUM(CASE WHEN status = 'success' THEN amount ELSE 0 END) as amount
       FROM recharges
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '${days} days'
       GROUP BY DATE(created_at)
       ORDER BY date DESC`,
      [userId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch daily stats" })
  }
})

// Get operator-wise breakdown
router.get("/operators", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!

    const result = await pool.query(
      `SELECT 
        o.name,
        COUNT(r.id) as count,
        SUM(CASE WHEN r.status = 'success' THEN 1 ELSE 0 END) as successful,
        SUM(r.amount) as volume
       FROM recharges r
       JOIN plans p ON r.plan_id = p.id
       JOIN operators o ON p.operator_id = o.id
       WHERE r.user_id = $1
       GROUP BY o.id, o.name
       ORDER BY volume DESC`,
      [userId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch operator stats" })
  }
})

// Get recharge amount distribution
router.get("/amount-distribution", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!

    const result = await pool.query(
      `SELECT 
        CASE
          WHEN amount < 100 THEN '< ₹100'
          WHEN amount >= 100 AND amount < 300 THEN '₹100-300'
          WHEN amount >= 300 AND amount < 500 THEN '₹300-500'
          WHEN amount >= 500 THEN '> ₹500'
        END as range,
        COUNT(*) as count,
        SUM(amount) as volume
       FROM recharges
       WHERE user_id = $1 AND status = 'success'
       GROUP BY range
       ORDER BY 
        CASE range
          WHEN '< ₹100' THEN 1
          WHEN '₹100-300' THEN 2
          WHEN '₹300-500' THEN 3
          WHEN '> ₹500' THEN 4
        END`,
      [userId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch distribution" })
  }
})

// Get success rate trend
router.get("/success-rate", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!
    const days = Math.min(Number.parseInt(req.query.days as string) || 30, 90)

    const result = await pool.query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successful,
        ROUND(SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END)::NUMERIC / COUNT(*) * 100, 2) as rate
       FROM recharges
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '${days} days'
       GROUP BY DATE(created_at)
       ORDER BY date DESC`,
      [userId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch success rate" })
  }
})

// Get commission earnings report
router.get("/commissions", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!
    const days = Math.min(Number.parseInt(req.query.days as string) || 30, 90)

    const result = await pool.query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        SUM(commission_amount) as amount,
        AVG(commission_amount) as average
       FROM commissions
       WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '${days} days'
       GROUP BY DATE(created_at)
       ORDER BY date DESC`,
      [userId],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch commission report" })
  }
})

export default router
