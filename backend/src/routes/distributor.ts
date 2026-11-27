import express from "express"
import pool from "../db/connection"
import { verifyToken, requireRole, type AuthRequest } from "../middleware/auth"

const router = express.Router()

// Get all retailers under this distributor
router.get(
  "/retailers",
  verifyToken,
  requireRole(["distributor", "master_distributor"]),
  async (req: AuthRequest, res) => {
    try {
      const distributorId = req.userId!

      const result = await pool.query(
        `SELECT u.id, u.name, u.email, u.phone, u.status, u.created_at,
              COUNT(r.id) as total_recharges,
              SUM(CASE WHEN r.status = 'success' THEN r.amount ELSE 0 END) as total_volume
       FROM users u
       LEFT JOIN recharges r ON u.id = r.user_id
       WHERE u.parent_id = $1 AND u.role = 'retailer'
       GROUP BY u.id
       ORDER BY u.created_at DESC`,
        [distributorId],
      )

      res.json(result.rows)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: "Failed to fetch retailers" })
    }
  },
)

// Get commission details for a retailer
router.get(
  "/retailers/:retailerId/commissions",
  verifyToken,
  requireRole(["distributor", "master_distributor"]),
  async (req: AuthRequest, res) => {
    try {
      const { retailerId } = req.params
      const distributorId = req.userId!

      // Verify ownership
      const ownershipCheck = await pool.query("SELECT parent_id FROM users WHERE id = $1", [retailerId])
      if (ownershipCheck.rows.length === 0 || ownershipCheck.rows[0].parent_id !== distributorId) {
        return res.status(403).json({ error: "Not authorized" })
      }

      const result = await pool.query(
        `SELECT c.*, r.phone_number, r.amount as recharge_amount,
              p.name as plan_name, o.name as operator_name
       FROM commissions c
       JOIN recharges r ON c.recharge_id = r.id
       JOIN plans p ON r.plan_id = p.id
       JOIN operators o ON p.operator_id = o.id
       WHERE c.user_id = $1
       ORDER BY c.created_at DESC
       LIMIT 50`,
        [distributorId],
      )

      res.json(result.rows)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: "Failed to fetch commissions" })
    }
  },
)

// Get network statistics
router.get(
  "/network/stats",
  verifyToken,
  requireRole(["distributor", "master_distributor"]),
  async (req: AuthRequest, res) => {
    try {
      const distributorId = req.userId!

      const result = await pool.query(
        `SELECT
        (SELECT COUNT(*) FROM users WHERE parent_id = $1 AND role = 'retailer') as total_retailers,
        (SELECT COUNT(*) FROM recharges WHERE user_id IN (
          SELECT id FROM users WHERE parent_id = $1
        ) AND status = 'success') as total_recharges,
        (SELECT SUM(amount) FROM recharges WHERE user_id IN (
          SELECT id FROM users WHERE parent_id = $1
        ) AND status = 'success') as total_volume,
        (SELECT SUM(commission_amount) FROM commissions WHERE user_id = $1 AND status = 'pending') as pending_commissions,
        (SELECT SUM(commission_amount) FROM commissions WHERE user_id = $1 AND status = 'paid') as paid_commissions`,
        [distributorId],
      )

      res.json(result.rows[0])
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: "Failed to fetch network stats" })
    }
  },
)

// Get commission report for period
router.get(
  "/commissions/report",
  verifyToken,
  requireRole(["distributor", "master_distributor"]),
  async (req: AuthRequest, res) => {
    try {
      const distributorId = req.userId!
      const { startDate, endDate } = req.query

      let query = `
      SELECT 
        DATE(c.created_at) as date,
        COUNT(*) as commission_count,
        SUM(commission_amount) as total_amount,
        AVG(commission_amount) as average_amount
      FROM commissions c
      WHERE c.user_id = $1
    `
      const params: any[] = [distributorId]
      let paramIndex = 2

      if (startDate) {
        query += ` AND c.created_at >= $${paramIndex}`
        params.push(startDate)
        paramIndex++
      }

      if (endDate) {
        query += ` AND c.created_at <= $${paramIndex}`
        params.push(endDate)
        paramIndex++
      }

      query += ` GROUP BY DATE(c.created_at) ORDER BY date DESC`

      const result = await pool.query(query, params)
      res.json(result.rows)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: "Failed to fetch commission report" })
    }
  },
)

// Get retailer performance
router.get(
  "/retailers/:retailerId/performance",
  verifyToken,
  requireRole(["distributor", "master_distributor"]),
  async (req: AuthRequest, res) => {
    try {
      const { retailerId } = req.params
      const distributorId = req.userId!

      // Verify ownership
      const ownershipCheck = await pool.query("SELECT parent_id FROM users WHERE id = $1", [retailerId])
      if (ownershipCheck.rows.length === 0 || ownershipCheck.rows[0].parent_id !== distributorId) {
        return res.status(403).json({ error: "Not authorized" })
      }

      const result = await pool.query(
        `SELECT
        COUNT(*) as total_transactions,
        COUNT(CASE WHEN status = 'success' THEN 1 END) as successful,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed,
        SUM(CASE WHEN status = 'success' THEN amount ELSE 0 END) as total_volume,
        AVG(CASE WHEN status = 'success' THEN amount ELSE NULL END) as average_transaction,
        MIN(created_at) as first_transaction,
        MAX(created_at) as last_transaction
       FROM recharges WHERE user_id = $1`,
        [retailerId],
      )

      res.json(result.rows[0])
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: "Failed to fetch performance" })
    }
  },
)

export default router
