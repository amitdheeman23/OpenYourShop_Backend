import express from 'express'
import upload from '../models/middlewares/upload.middleware.js'

const router = express.Router()

// 🔹 IMAGE UPLOAD API
router.post('/image', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image uploaded',
      })
    }

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`

    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      url: imageUrl,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
})

export default router