import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";

/* ADD PRODUCT */
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subcategory,
      sizes,
      bestseller,
    } = req.body;

    // Filter out any undefined paths before sending to Cloudinary
const images = [
  req.files.image1 && req.files.image1[0],
  req.files.image2 && req.files.image2[0],
  req.files.image3 && req.files.image3[0],
  req.files.image4 && req.files.image4[0]
].filter((item) => item !== undefined);

const imageUrls = await Promise.all(
  images.map(async (item) => {
    let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
    return result.secure_url;
  })
);

    const product = await productModel.create({
      name,
      description,
      price,
      category,
      subcategory,
      sizes: JSON.parse(sizes),
      bestseller: bestseller === "true",
      image: imageUrls,
      date: Date.now(),
    });

    res.json({ success: true,message:"Product Added", product });
    console.log("Images ",imageUrls);
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Add product failed" });
  }
};

/* LIST PRODUCTS */
export const listProduct = async (req, res) => {
  try {
    const products = await productModel.find({});
    res.json({ success: true, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* REMOVE PRODUCT */
/* REMOVE PRODUCT */
export const removeProduct = async (req, res) => {
  try {
    // Change .query to .body
    const deletedProduct = await productModel.findByIdAndDelete(req.body.id);
    
    if (!deletedProduct) {
        return res.json({ success: false, message: "Product not found in DB" });
    }

    res.json({ success: true, message: "Product Removed" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* SINGLE PRODUCT */
export const singleProduct = async (req, res) => {
  try {
    const {productId}=req.body
    const product = await productModel.findById(productId);
    res.json({ success: true, product });
  } catch {
    res.status(404).json({ success: false });
  }
};