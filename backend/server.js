import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import userRouter from './routes/userRoute.js';
import productRouter from './routes/productRoute.js';
import path from 'path';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';

// App Config
const app = express();
const port = process.env.PORT || 4000;

// DB & Cloudinary
connectDB();
connectCloudinary();

// Middlewares
app.use(express.json());
app.use(cors());

// ⭐ SERVE UPLOADED IMAGES (THIS IS THE FIX)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ✅ serverless-safe initialization
let isConnected = false;
app.use(async (req, res, next) => {
  try {
    if (!isConnected) {
      await connectDB();
      connectCloudinary();
      isConnected = true;
    }
    next();
  } catch (err) {
    console.error("Init error:", err.message);
    res.status(500).json({ message: "Server init failed" });
  }
});

app.get("/", (req, res) => {
  res.status(200).send("API working 🚀");
});

app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`Server running locally on PORT ${PORT}`);
  });
}

export default app;