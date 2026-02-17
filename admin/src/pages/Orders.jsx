import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl, currency } from "../App";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);

  const fetchAllOrders = async () => {
    if (!token) return;

    try {
      const response = await axios.post(
        backendUrl + "/api/order/list",
        {},
        { headers: { token } }
      );

      if (response.data.success) {
        setOrders(response.data.orders.reverse());
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };
  const statusHandler=async(event,orderId)=>{
    try {
      const response=await axios.post(backendUrl + '/api/order/status', {orderId, status:event.target.value},{headers:{token}})
      if (response.data.success) {
        await fetchAllOrders()
      }
    } catch (error) {
      console.log(error)
      toast.error(response.data.message)
      
    }
  }

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  return (
    <div className="w-full flex flex-col items-center">
      <h3 className="text-xl font-semibold mb-6">Order Page</h3>

      <div className="w-full flex flex-col items-center">
        {orders.length === 0 && <p>No orders found</p>}

        {orders.map((order, index) => (
          <div
            key={index}
            className="w-[1100px] border border-black rounded-md p-6 mb-5 bg-white"
          >

            {/* =========================================
                MAIN ROW (IMAGE │ NAME+ADDRESS │ ORDER INFO │ PRICE │ DROPDOWN)
            ========================================== */}
            <div className="flex items-start justify-between gap-6 w-full">

              {/* 1️⃣ IMAGE */}
              <img
                src={assets.parcel_icon}
                className="w-14 h-14 object-contain"
                alt="parcel"
              />

              {/* 2️⃣ NAME + ADDRESS */}
              <div className="flex flex-col w-[30%] text-sm leading-5">
                {order.items.map((item, idx) => (
                  <p key={idx} className="font-medium">
                    {item.name} x {item.quantity} ({item.size})
                  </p>
                ))}

                <p className="mt-2 font-semibold">
                  {order.address.firstname} {order.address.lastName}
                </p>

                <p>{order.address.street},</p>
                <p>
                  {order.address.city}, {order.address.state},{" "}
                  {order.address.pincode}
                </p>

                <p className="mt-1">{order.address.phone}</p>
              </div>

              {/* 3️⃣ ORDER INFO (NOW HORIZONTAL, IN MAIN ROW) */}
              <div className="text-sm leading-6 w-[20%]">
                <p>Items: {order.items.length}</p>
                <p>Method: {order.paymentMethod}</p>
                <p>Payment: {order.payment ? "Done" : "Pending"}</p>
                <p>Date: {new Date(order.date).toLocaleDateString()}</p>
              </div>

              {/* 4️⃣ PRICE */}
              <p className="font-bold text-lg whitespace-nowrap mt-1">
                {currency}
                {order.amount}
              </p>

              {/* 5️⃣ DROPDOWN */}
              <select onChange={(event)=>statusHandler(event,order._id)} value={order.status} className="border border-black p-2 rounded-md w-40">
                <option>Order Placed</option>
                <option>Packing</option>
                <option>Shipped</option>
                <option>Out for Delivery</option>
                <option>Delivered</option>
              </select>

            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
