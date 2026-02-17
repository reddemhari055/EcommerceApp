
import ordermodel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from 'stripe'
import razorpay from 'razorpay'


//Global Variables
const currency='inr'
const deliveryCharge=10

//gateway Initialize
const stripe=new Stripe(process.env.STRIPE_SECRET_KEY)

const razorpayInstance=new razorpay({
    key_id:process.env.RAZORPAY_KEY_ID,
    key_secret:process.env.RAZORPAY_KEY_SECRET,
})

//Placing orders using COD Method

const placeOrder=async(req,res)=>{
   try {
    const userId = req.userId;
    const { items, amount, address } = req.body;

    const orderData={
        userId,
        items,
        address,
        amount,
        paymentMethod:"COD",
        payment:false,
        date:Date.now()
    }
    const newOrder=new ordermodel(orderData)
    await newOrder.save()

    await userModel.findByIdAndUpdate(userId,{cartData:{}})

    res.json({success:true,message:"Order Placed"})

   } catch (error) {
    console.log(error);
    res.json({success:false , message:error.message})
    
   }
}

//Placing orders using Stripe Method

const placeOrderStripe=async(req,res)=>{
    try {
        const userId = req.userId;
        const { items, amount, address } = req.body
        const {origin}=req.headers;
        
        const orderData={
        userId,
        items,
        address,
        amount,
        paymentMethod:"Stripe",
        payment:false,
        date:Date.now()
    }
    const newOrder=new ordermodel(orderData)
    await newOrder.save()

    const line_items=items.map((item)=>({
        price_data:{
            currency:currency,
            product_data:{
                name:item.name
            },
            unit_amount:item.price*100
        },
        quantity:item.quantity
    }))
    line_items.push({
         price_data:{
            currency:currency,
            product_data:{
                name:'Delivery charges '
            },
            unit_amount:deliveryCharge*100
        },
        quantity:1
    })
    const session=await stripe.checkout.sessions.create({
        success_url: `${origin}/verify?success=true&orderId=${newOrder._id}&session_id={CHECKOUT_SESSION_ID}`,

        cancel_url:`${origin}/verify?success=false&orderId=${newOrder._id}`,
        line_items,
        mode:'payment'
    })
    res.json({success:true,session_url:session.url})


    } catch (error) {
        console.log(error);
         res.json({success:false , message:error.message})
    }
    
}
// Verify Stripe Payment
// Verify Stripe Payment
const verifyStripe = async (req, res) => {
  try {
    const { orderId, session_id } = req.body;

    if (!session_id) {
      return res.status(400).json({ success: false, message: "Session ID missing" });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status === "paid") {
      await ordermodel.findByIdAndUpdate(orderId, {
        payment: true,
        paymentId: session.payment_intent,
      });

      await userModel.findByIdAndUpdate(req.userId, { cartData: {} });

      res.json({ success: true, message: "Payment verified" });
    } else {
      res.status(400).json({ success: false, message: "Payment not completed" });
    }
  } catch (error) {
    console.log("Stripe Verify Error:", error.message);
    res.status(500).json({ success: false, message: "Verification failed" });
  }
};

//Placing orders using Razorpay Method

const placeOrderRazorpay=async(req,res)=>{
    try {
        const userId = req.userId;
        const { items, amount, address } = req.body
        
        
        const orderData={
        userId,
        items,
        address,
        amount,
        paymentMethod:"Razorpay",
        payment:false,
        date:Date.now()
    }
    const newOrder=new ordermodel(orderData)
    await newOrder.save()
    const options={
        amount:amount*100,
        currency:currency.toUpperCase(),
        receipt:newOrder._id.toString()
    }
    await razorpayInstance.orders.create(options,(error,order)=>{
        if (error) {
            console.log(error)
            return res.json({success:false, message:error})
            
        }
        res.json({success:true,order})
    })

    } catch (error) {
        console.log(error);
        res.json({success:false , message:error.message})
    }
}
const verifyRazorpay=async(req,res)=>{
    try {
        const{userId,razorpay_order_id}=req.body

        const orderInfo=await razorpayInstance.orders.fetch(razorpay_order_id)
        if (orderInfo.status==='paid') {
            await ordermodel.findByIdAndUpdate(orderInfo.receipt,{payment:true});
            await userModel.findByIdAndUpdate(userId,{cartData:{}})
            res.json({success:true,message:"Payment Successful"})
        }else{
            res.json({success:false,message:'Payment Failed'})
        }
        
    } catch (error) {
        console.log(error);
        res.json({success:false , message:error.message})
    }
}

// All Orders data for Admin Panel
const allOrders=async(req,res)=>{
    try {
        const orders=await ordermodel.find({})
        res.json({success:true,orders})
    } catch (error) {
        console.log(error);
        res.json({success:false , message:error.message})
    }
    
}

// User Orders data for Frontend
const userOrders=async(req,res)=>{
    try {
    const orders = await ordermodel.find({ userId: req.userId });

    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
    
}
// Update Order Status from Admin Pannel
const updateStatus=async(req,res)=>{
    try {
        const{orderId,status}=req.body
        await ordermodel.findByIdAndUpdate(orderId,{status})
        res.json({success:true,message:"Status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success:false , message:error.message})
    }
}

export{verifyRazorpay,placeOrder,placeOrderStripe,placeOrderRazorpay,allOrders,userOrders,updateStatus,verifyStripe}