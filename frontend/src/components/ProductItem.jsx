import { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";

const ProductItem = ({ id, image, name, price }) => {
  const { currency } = useContext(ShopContext);

  // image already contains FULL Cloudinary URL
  const productImage = Array.isArray(image) ? image[0] : image;

  return (
    <Link to={`/product/${id}`} className="block text-gray-700">
      {/* Image */}
      <div className="w-full h-72 overflow-hidden bg-gray-100">
        <img
          src={productImage}
          alt={name}
          className="w-full h-full object-cover hover:scale-110 transition duration-300"
        />
      </div>

      {/* Text */}
      <p className="pt-3 pb-1 text-sm">{name}</p>
      <p className="text-sm font-medium">
        {currency}{price}.00
      </p>
    </Link>
  );
};

export default ProductItem;
