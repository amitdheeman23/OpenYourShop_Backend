import express from 'express'
import UserModel from '../models/user.js'
import mongoose from 'mongoose'

const router = express.Router()

router.get('/seller', async (req, res) => {
  try {
    const sellers = await UserModel.find({ role: 'seller' });

    return res.status(200).json({
      success: true,
      sellerList: sellers,
      message: sellers.length ? 'Seller list fetched successfully' : 'No sellers found',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});


router.get('/buyer', async (req, res) => {
  const buyer = await UserModel.find({ role: 'buyer' })
  res.json(buyer)
})

router.put('/seller/approve/:sellerId', async (req, res) => {
  try {
    const { sellerId } = req.params
    const { isActive } = req.body
    console.log('sellerIdsellerId', sellerId)

    if (!mongoose.Types.ObjectId.isValid(sellerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid sellerId.',
      })
    }

    const seller = await UserModel.findOne({ _id: sellerId })
    console.log('sellerseller', seller)

    console.log('ROLE CHECK:', seller.role)

    if (!seller || seller.role !== 'seller') {
      return res.status(404).json({
        success: false,
        message: 'Seller not found',
      })
    }

    seller.isActive = isActive === true
    await seller.save()

    return res.status(200).json({
      success: true,
      message: isActive ? 'Seller approved successfully' : 'Seller blocked successfully',

      id: seller._id,
      name: seller.name,
      isActive: seller.isActive,
    })
  } catch (error) {
    console.log('Internal server error')
  }
})

export default router
