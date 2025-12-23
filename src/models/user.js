import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  email: {
    type: String,
    unique: true,
    required: true,
  },

  password: {
    type: String,
    required: true,
  },
  // userImage: {
  //   type: String,
  // },

  role: {
    type: String,
    enum: ['admin', 'seller', 'buyer'],
    default: 'buyer',
  },

  isActive: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.model('User', UserSchema)
