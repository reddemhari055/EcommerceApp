import React, { useContext, useState } from "react";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { assets } from "../assets/assets";
import { ShopContext } from "../context/ShopContext";
import { toast } from "react-toastify";
import axios from "axios";

const PlaceOrder = () => {
  const [method, setMethod] = useState("cod");

  const {
    navigate,
    backendUrl,
    token,
    cartItems,
    setCartItems,
    getCartAmount,
    delivery_fee,
    products,
    getAuthHeader,
  } = useContext(ShopContext);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const initPay = (order) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.currency,
      name: "Order Payment",
      description: "Order Payment",
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        try {
          const { data } = await axios.post(
            backendUrl + "/api/order/verifyRazorpay",
            response,
            { headers: getAuthHeader() }
          );

          if (data.success) {
            toast.success("Payment Successful 🎉");
            setCartItems({});
            navigate("/orders");
          }
        } catch (error) {
          toast.error(error.message);
        }
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      let orderItems = [];

      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(
              products.find((product) => product._id === items)
            );

            if (itemInfo) {
              itemInfo.size = item;
              itemInfo.quantity = cartItems[items][item];
              orderItems.push(itemInfo);
            }
          }
        }
      }

      const orderData = {
        address: formData,
        items: orderItems,
        amount: getCartAmount() + delivery_fee,
      };

      switch (method) {
        case "cod": {
          const response = await axios.post(
            backendUrl + "/api/order/place",
            orderData,
            { headers: getAuthHeader() }
          );

          if (response.data.success) {
            toast.success("Order placed successfully 🎉");
            setCartItems({});
            navigate("/orders");
          } else {
            toast.error(response.data.message);
          }
          break;
        }

        case "stripe": {
          const responseStripe = await axios.post(
            backendUrl + "/api/order/stripe",
            orderData,
            { headers: getAuthHeader() }
          );

          if (responseStripe.data.success) {
            window.location.href = responseStripe.data.session_url;
          } else {
            toast.error("Stripe session creation failed");
          }
          break;
        }

        case "razorpay": {
          const responseRazorpay = await axios.post(
            backendUrl + "/api/order/razorpay",
            orderData,
            { headers: getAuthHeader() }
          );

          if (responseRazorpay.data.success) {
            initPay(responseRazorpay.data.order);
          } else {
            toast.error("Error occurred in Razorpay");
          }
          break;
        }

        default:
          break;
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || "Order failed"
      );
    }
  };

  return (
    <>
      {/* ✅ Back Button */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-sm text-gray-600 hover:text-black"
        >
          ← Back
        </button>
      </div>

      <form
        onSubmit={onSubmitHandler}
        className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t"
      >
        {/* LEFT SIDE */}
        <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
  <div className="text-xl sm:text-2xl my-3">
    <Title text1={"DELIVERY"} text2={"INFORMATION"} />
  </div>

  <div className="flex gap-3">
    <input
      required
      type="text"
      onChange={onChangeHandler}
      name="firstName"
      value={formData.firstName}
      placeholder="First Name"
      className="border border-gray-300 py-1.5 px-3.5 w-full"
    />
    <input
      required
      type="text"
      onChange={onChangeHandler}
      name="lastName"
      value={formData.lastName}
      placeholder="Last Name"
      className="border border-gray-300 py-1.5 px-3.5 w-full"
    />
  </div>

  <input
    required
    type="email"
    onChange={onChangeHandler}
    name="email"
    value={formData.email}
    placeholder="Enter Email"
    className="border border-gray-300 py-1.5 px-3.5 w-full"
  />

  <input
    required
    type="text"
    onChange={onChangeHandler}
    name="street"
    value={formData.street}
    placeholder="Street"
    className="border border-gray-300 py-1.5 px-3.5 w-full"
  />

  <div className="flex gap-3">
    <input
      required
      type="text"
      onChange={onChangeHandler}
      name="city"
      value={formData.city}
      placeholder="City"
      className="border border-gray-300 py-1.5 px-3.5 w-full"
    />
    <input
      required
      type="text"
      onChange={onChangeHandler}
      name="state"
      value={formData.state}
      placeholder="State"
      className="border border-gray-300 py-1.5 px-3.5 w-full"
    />
  </div>

  <div className="flex gap-3">
    <input
      required
      type="text"
      onChange={onChangeHandler}
      name="zipcode"
      value={formData.zipcode}
      placeholder="Zip Code"
      className="border border-gray-300 py-1.5 px-3.5 w-full"
    />
    <input
      required
      type="text"
      onChange={onChangeHandler}
      name="country"
      value={formData.country}
      placeholder="Country"
      className="border border-gray-300 py-1.5 px-3.5 w-full"
    />
  </div>

  <input
    required
    type="number"
    onChange={onChangeHandler}
    name="phone"
    value={formData.phone}
    placeholder="Phone"
    className="border border-gray-300 py-1.5 px-3.5 w-full"
  />
</div>

        {/* RIGHT SIDE */}
        <div className="mt-8">
          <div className="mt-8 min-w-80">
            <CartTotal />
          </div>

          <div className="mt-12">
            <Title text1={"PAYMENT"} text2={"METHOD"} />

            <div className="flex gap-3 flex-col lg:flex-row">
              {/* Stripe */}
              <div
                onClick={() => setMethod("stripe")}
                className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
              >
                <p
                  className={`min-w-3.5 h-3.5 border rounded-full ${
                    method === "stripe" ? "bg-green-500" : ""
                  }`}
                ></p>
                <img
                  src={assets.stripe_logo}
                  className="h-5 w-14 mx-4"
                  alt=""
                />
              </div>

              {/* Razorpay */}
              <div
                onClick={() => setMethod("razorpay")}
                className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
              >
                <p
                  className={`min-w-3.5 h-3.5 border rounded-full ${
                    method === "razorpay" ? "bg-green-500" : ""
                  }`}
                ></p>
                <img
                  src={assets.razorpay_logo}
                  className="h-3.5 w-15 mx-4"
                  alt=""
                />
              </div>

              {/* COD */}
              <div
                onClick={() => setMethod("cod")}
                className="flex items-center gap-3 border p-2 px-3 cursor-pointer"
              >
                <p
                  className={`min-w-3.5 h-3.5 border rounded-full ${
                    method === "cod" ? "bg-green-500" : ""
                  }`}
                ></p>
                <p className="text-gray-900 font-medium mx-4">
                  CASH ON DELIVERY
                </p>
              </div>
            </div>

            <div className="w-full text-end mt-8">
              <button
                type="submit"
                className="bg-black text-white px-16 py-3 text-sm"
              >
                PLACE ORDER
              </button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default PlaceOrder;