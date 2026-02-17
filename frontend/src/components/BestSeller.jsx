import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "./ProductItem";

const BestSeller = () => {
  const { products } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);

 useEffect(() => {
  console.log("PRODUCTS FROM API 👉", products);

  if (!products || products.length === 0) return;

  const bestProducts = products.filter(
    (item) => item.bestseller === true
  );

  if (bestProducts.length > 0) {
    setBestSeller(bestProducts.slice(0, 5));
  } else {
    setBestSeller(products.slice(0, 5));
  }
}, [products]);


  return (
    <div className="my-16 px-4 sm:px-6 lg:px-12">
      {/* HEADING */}
      <div className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-wide text-gray-900">
          <span className="text-gray-800">BEST</span>{" "}
          <span className="text-indigo-600">SELLER</span>
        </h2>

        <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-gray-600 leading-relaxed">
          Discover our most-loved styles, handpicked by customers across all
          ages. From everyday essentials to standout fashion pieces, these best
          sellers define comfort, quality, and timeless design.
        </p>
      </div>

      {/* PRODUCTS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 gap-y-8">
        {bestSeller.map((item) => (
          <ProductItem
            key={item._id}
            id={item._id}
            name={item.name}
            image={item.image}
            price={item.price}
          />
        ))}
      </div>
    </div>
  );
};

export default BestSeller;
