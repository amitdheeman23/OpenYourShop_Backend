import express from 'express';
import ProductModel from '../models/product.js';
import UserModel from '../models/user.js';
import mongoose from 'mongoose';
import product from '../models/user.js';

const router = express.Router();


router.post('/add', async (req, res) => {
    try {
        const { name, description, price, stock, category, sellerId } = req.body;

        if (!name || !price || !category || !sellerId) {
            return res.status(400).json({
                success: false,
                message: 'Name, price, category and sellerId are required'
            });
        }

        const seller = await UserModel.findById(sellerId);
        if (!seller || seller.role !== 'seller') {
            return res.status(404).json({
                success: false,
                message: 'Seller not found'
            });
        }
        if (!seller.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Seller not approved by admin'
            });
        }

        const newProduct = new ProductModel({
            name,
            description,
            price,
            stock,
            category,
            sellerId,
            isApproved: false
        });

        await newProduct.save();

        return res.status(201).json({
            success: true,
            message: 'Product added successfully. Waiting for admin approval.',
            data: newProduct
        });

    } catch (error) {
        console.error('ADD PRODUCT ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

//Product update

router.put("/product/:productId",async(req,res)=>{
  try{
      const {productId}=req.params;
            const { name, description, price, stock, category, sellerId } = req.body;

            if(!mongoose.Types.ObjectId.isValid(productId)){
                return res.status(400).json({
                    success:false,
                    message:"Invalid productId."
                })
            }

            if(!mongoose.Types.ObjectId.isValid(sellerId)){

                return res.status(400).json({
                    success:false,
                    message:"Invalid sellerId."
                })
            }

        const seller=await UserModel.findById(sellerId);
        if(!seller || seller.role!=='seller'){
            return res.status(400).json({
                success:false,
                message:"Seller not found."
            })
        }

        if(!seller.isActive){
            return res.status(403).json({
                success:false,
                message:"Seller not approved by admin."
            })
        }

        const product=await ProductModel.findById(productId);

        if(!product){
            return res.status(404).json({
                success:false,
                mesage:"product not found."
            })
        }

        if(!product.sellerId.toString()!==sellerId){
            return res.status(403).json({
                success:false,
                message:"You can update only your own product."
            })
        }

        if(name) product.name=name
        if(description) product.description=description
        if(price) product.price=price
        if(stock!==undefined) product.stock=stock
        if(category) product.category=category;
        product.isActive=false
        await product.save();

        return res.status(200).json({
            success:true,
            message:"Product updated successfully. waiting for adminapproval.",
            data:product
        })
  }catch (error){
    return res.status(500).json({
        success:false,
        message:"Internal server error."
    })
  }

})

//product list

router.get('/productList',async(req,res)=>{
    try{
            const products =await ProductModel.find({isActive:true}).populate('sellerId','name email');

    return res.status(200).json({
        success:true,
        count:product.length,
        date:products
        
    })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal server error."
        })
    }
})

export default router;
