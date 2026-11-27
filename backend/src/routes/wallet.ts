import express from "express"
import pool from "../db/connection"
import { verifyToken, type AuthRequest } from "../middleware/auth"

const router = express.Router()

// Get wallet balance
router.get("/balance", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!

    const result = await pool.query("SELECT balance, updated_at FROM wallet WHERE user_id = $1", [userId])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Wallet not found" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch balance" })
  }
})

// Get transaction history
router.get("/transactions", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!
    const limit = Math.min(Number.parseInt(req.query.limit as string) || 50, 100)
    const offset = Number.parseInt(req.query.offset as string) || 0

    const result = await pool.query(
      `SELECT id, type, amount, description, created_at
       FROM wallet_transactions
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    )

    const countResult = await pool.query("SELECT COUNT(*) FROM wallet_transactions WHERE user_id = $1", [userId])

    res.json({
      transactions: result.rows,
      total: Number.parseInt(countResult.rows[0].count),
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch transactions" })
  }
})

// Request wallet top-up (mock payment)
router.post("/topup", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!
    const { amount, paymentMethod } = req.body

    if (!amount || Number.parseFloat(amount) <= 0) {
      return res.status(400).json({ error: "Invalid amount" })
    }

    const parsedAmount = Number.parseFloat(amount)

    if (parsedAmount < 100) {
      return res.status(400).json({ error: "Minimum top-up is ₹100" })
    }

    if (parsedAmount > 100000) {
      return res.status(400).json({ error: "Maximum top-up is ₹100,000" })
    }

    // Create payment record
    const paymentResult = await pool.query(
      `INSERT INTO payments (user_id, amount, payment_method, status)
       VALUES ($1, $2, $3, $4)
       RETURNING id, status, created_at`,
      [userId, parsedAmount, paymentMethod || "bank_transfer", "pending"],
    )

    const paymentId = paymentResult.rows[0].id

    // Simulate payment processing (in real scenario, this would be async callback from payment gateway)
    // For demo, we'll auto-approve after 2 seconds
    setTimeout(async () => {
      try {
        // Update payment status
        await pool.query("UPDATE payments SET status = $1 WHERE id = $2", ["completed", paymentId])

        // Credit wallet
        await pool.query(
          "UPDATE wallet SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2",
          [parsedAmount, userId],
        )

        // Record transaction
        await pool.query(
          `INSERT INTO wallet_transactions (user_id, type, amount, description)
         VALUES ($1, $2, $3, $4)`,
          [userId, "credit", parsedAmount, `Wallet top-up via ${paymentMethod || "bank transfer"}`],
        )
      } catch (error) {
        console.error("Error processing payment:", error)
      }
    }, 2000)

    res.status(201).json({
      paymentId,
      status: "pending",
      amount: parsedAmount,
      message: "Top-up initiated. Processing payment...",
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to initiate top-up" })
  }
})

// Get payment status
router.get("/payments/:paymentId", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!
    const { paymentId } = req.params

    const result = await pool.query("SELECT * FROM payments WHERE id = $1 AND user_id = $2", [paymentId, userId])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Payment not found" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch payment status" })
  }
})

// Get wallet summary
router.get("/summary", verifyToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!

    const result = await pool.query(
      `SELECT
        w.balance as current_balance,
        (SELECT SUM(amount) FROM wallet_transactions WHERE user_id = $1 AND type = 'credit') as total_credited,
        (SELECT SUM(amount) FROM wallet_transactions WHERE user_id = $1 AND type = 'debit') as total_debited,
        (SELECT COUNT(*) FROM wallet_transactions WHERE user_id = $1 AND type = 'credit') as credit_count,
        (SELECT COUNT(*) FROM wallet_transactions WHERE user_id = $1 AND type = 'debit') as debit_count
       FROM wallet w
       WHERE w.user_id = $1`,
      [userId],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Wallet not found" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch summary" })
  }
})

export default router
