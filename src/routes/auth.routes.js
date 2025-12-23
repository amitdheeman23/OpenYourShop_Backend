import express from 'express'
import userModel from '../models/user.js'
import upload from '../models/middlewares/upload.middleware.js'

const router = express.Router()

// ================= REGISTER =================
router.post('/register', upload.single('profileImage'), async (req, res) => {
  try {
    const { name, email, password, role } = req.body

    // 🔹 Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.',
      })
    }

    // 🔹 Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email id.',
      })
    }

    // 🔹 Role validation
    const allowedRoles = ['buyer', 'seller']
    const userRole = role || 'buyer'

    if (!allowedRoles.includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Allowed roles: buyer, seller.',
      })
    }

    // 🔹 Duplicate email check
    const existingUser = await userModel.findOne({ email })
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered.',
      })
    }

    // 🔹 Create user
    const newUser = new userModel({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: userRole,
      isActive: userRole === 'buyer',
      profileImage: req.file ? req.file.filename : null,
    })

    await newUser.save()

    return res.status(201).json({
      success: true,
      message:
        userRole === 'seller'
          ? 'Seller registered successfully. Waiting for admin approval.'
          : 'Buyer registered successfully.',
      data: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isActive: newUser.isActive,
        profileImage: newUser.profileImage,
      },
    })
  } catch (error) {
    console.error('Register error:', error)
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
})

// ================= LOGIN =================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    // 🔹 1. Required fields check
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    // 🔹 2. Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      })
    }

    // 🔹 3. Find user by email
    const user = await userModel.findOne({ email: email.toLowerCase() })

    // 🔹 4. User not found
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    // 🔹 5. Password check (plain text for now)
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password',
      })
    }

    // 🔹 6. Seller approval check
    if (user.role === 'seller' && !user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Seller account is pending admin approval',
      })
    }

    // 🔹 7. Success
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    })
  } catch (error) {
    console.error('Login error 👉', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
})


export default router
