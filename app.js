import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import path from 'path'
import adminRoutes from './src/routes/admin.routes.js'
import authRoutes from './src/routes/auth.routes.js'
import productRoutes from './src/routes/product.routes.js'
import uploadRoutes from './src/routes/upload.routes.js'

const app = express()

app.use(cors())
app.use(express.json())

mongoose
  .connect('mongodb://127.0.0.1:27017/OpenYourShop')
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.error('DB Error:', err))
app.use('/uploads', express.static('uploads'))

app.use('/api', adminRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/product', productRoutes)
app.use('/api/upload', uploadRoutes)

export default app
