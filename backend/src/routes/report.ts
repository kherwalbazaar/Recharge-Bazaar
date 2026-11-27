import express from "express"
import pool from "../db/connection"
import { verifyToken } from "../middleware/auth"

const router = express.Router()

router.get("/dashboard", verifyToken, async (req, res) => {
  try {
    const userId = (req as any).userId

    const rechargesResult = await pool.query(
      "SELECT COUNT(*) as total_recharges, SUM(amount) as total_amount FROM recharges WHERE user_id = $1 AND status = $2",
      [userId, "success"],
    )

    const commissionResult = await pool.query(
      "SELECT SUM(commission_amount) as total_commission FROM commissions WHERE user_id = $1 AND status = $2",
      [userId, "pending"],
    )

    const walletResult = await pool.query("SELECT balance FROM wallet WHERE user_id = $1", [userId])

    res.json({
      recharges: rechargesResult.rows[0],
      commissions: commissionResult.rows[0],
      wallet: walletResult.rows[0],
    })
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard" })
  }
})

export default router
