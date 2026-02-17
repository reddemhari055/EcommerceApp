import { assets } from "../assets/assets";
import { backendUrl } from "../App";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const Add = ({ token }) => {
  const [image1, setImage1] = useState(false);
  const [image2, setImage2] = useState(false);
  const [image3, setImage3] = useState(false);
  const [image4, setImage4] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Women");
  const [subcategory, setSubcategory] = useState("Topwear");
  const [sizes, setSizes] = useState([]);
  const [bestseller, setBestseller] = useState(false);

  const toggleSize = (size) => {
    setSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : [...prev, size]
    );
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", Number(price));
      formData.append("category", category);
      formData.append("subcategory", subcategory);
      formData.append("bestseller", bestseller);
      formData.append("sizes", JSON.stringify(sizes));

      image1 && formData.append("image1", image1);
      image2 && formData.append("image2", image2);
      image3 && formData.append("image3", image3);
      image4 && formData.append("image4", image4);

      const response = await axios.post(
        backendUrl + "/api/product/add",
        formData,
        { headers: { token } }
      );

      if (response.data.status) {
        toast.success("Product Added");
        setName("");
        setDescription("");
        setPrice("");
        setSizes([]);
        setBestseller(false);
        setImage1(false);
        setImage2(false);
        setImage3(false);
        setImage4(false);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="w-full flex justify-center py-10 bg-[#f6faf7] min-h-screen">
      <form
        onSubmit={onSubmitHandler}
        className="w-full max-w-4xl flex flex-col gap-6"
      >

        {/* IMAGE UPLOAD */}
        <div>
          <p className="mb-2 font-medium">Upload Image</p>
          <div className="flex gap-4">
            {[image1, image2, image3, image4].map((img, i) => (
              <label key={i} className="cursor-pointer">
                <img
                  src={!img ? assets.upload_area : URL.createObjectURL(img)}
                  alt="upload"
                  className="w-28 h-28 object-contain border border-dashed border-gray-400 rounded p-2 bg-white"
                />
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) =>
                    [setImage1, setImage2, setImage3, setImage4][i](
                      e.target.files[0]
                    )
                  }
                />
              </label>
            ))}
          </div>
        </div>

        {/* PRODUCT NAME */}
        <div>
          <p className="mb-2 font-medium">Product name</p>
          <input
            type="text"
            placeholder="Type here"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded outline-none"
            required
          />
        </div>

        {/* PRODUCT DESCRIPTION */}
        <div>
          <p className="mb-2 font-medium">Product description</p>
          <textarea
            placeholder="Write content here"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 border rounded outline-none"
            required
          />
        </div>

        {/* CATEGORY / SUBCATEGORY / PRICE */}
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="flex flex-col gap-2">
            <p className="font-medium">Product category</p>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-44 px-3 py-2 border rounded outline-none"
            >
              <option value="Women">Women</option>
              <option value="Men">Men</option>
              <option value="Kids">Kids</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <p className="font-medium">Sub category</p>
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-44 px-3 py-2 border rounded outline-none"
            >
              <option value="Topwear">Topwear</option>
              <option value="Bottomwear">Bottomwear</option>
              <option value="Winterwear">Winterwear</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <p className="font-medium">Product Price</p>
            <input
              type="number"
              placeholder="25"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-32 px-3 py-2 border rounded outline-none"
              required
            />
          </div>
        </div>

        {/* PRODUCT SIZES */}
        <div>
          <p className="mb-2 font-medium">Product Sizes</p>
          <div className="flex gap-3">
            {["S", "M", "L", "XL", "XXL"].map((size) => (
              <button
                type="button"
                key={size}
                onClick={() => toggleSize(size)}
                className={`px-4 py-1 border rounded transition ${
                  sizes.includes(size)
                    ? "bg-black text-white"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* BESTSELLER */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={bestseller}
            onChange={() => setBestseller(!bestseller)}
          />
          <p className="text-sm">Add to bestseller</p>
        </div>

        {/* ADD BUTTON */}
        <button
          type="submit"
          className="mt-4 w-full max-w-xs py-2 bg-black text-white rounded hover:opacity-90"
        >
          ADD
        </button>
      </form>
    </div>
  );
};

export default Add;
