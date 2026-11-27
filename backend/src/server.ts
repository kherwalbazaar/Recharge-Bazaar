import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import authRoutes from "./routes/auth"
import rechargeRoutes from "./routes/recharge"
import walletRoutes from "./routes/wallet"
import reportRoutes from "./routes/report"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/recharge", rechargeRoutes)
app.use("/api/wallet", walletRoutes)
app.use("/api/report", reportRoutes)

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
