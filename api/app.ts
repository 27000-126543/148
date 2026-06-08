import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import emissionRoutes from './routes/emissions.js'
import quotaRoutes from './routes/quotas.js'
import orderRoutes from './routes/orders.js'
import contractRoutes from './routes/contracts.js'
import verificationRoutes from './routes/verification.js'
import settingsRoutes from './routes/settings.js'
import supervisorRoutes from './routes/supervisor.js'
import financeRoutes from './routes/finance.js'
import notificationRoutes from './routes/notifications.js'
import marketRoutes from './routes/market.js'
import accountRoutes from './routes/accounts.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/emissions', emissionRoutes)
app.use('/api/quotas', quotaRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/contracts', contractRoutes)
app.use('/api/verification', verificationRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/supervisor', supervisorRoutes)
app.use('/api/finance', financeRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/market', marketRoutes)
app.use('/api/accounts', accountRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('API Error:', error)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
