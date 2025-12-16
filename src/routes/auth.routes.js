import express from 'express'
import userModel from '../model/user.js'
import upload from '../model/middleware/upload.js'

const router = express.Router()

router.post('/register', upload.single('profileImage'), async (req, res) => {
  try {
    console.log('req.bodyreq.body', req.body)

    const { name, email, password, role } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.',
      })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email id.',
      })
    }

    const allowedRoles = ['buyer', 'seller']
    const userRole = role || 'buyer'

    if (!allowedRoles.includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Allowed roles: buyer, seller.',
      })
    }

    const existingUser = await userModel.findOne({ email })
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered.',
      })
    }

    const newUser = new userModel({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: userRole,
      isActive: userRole === 'buyer' ? true : false,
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

router.post('/login', async (req, res) => {
  const { email, password } = req.body

  const isExistingUser = await userModel.findOne({ email, password })

  if (!isExistingUser) console.log('isExistingUser', isExistingUser)
})

export default router
