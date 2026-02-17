import { useEffect, useContext } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import { toast } from "react-toastify";

const Verify = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  // ✅ include token from context
  const { backendUrl, getAuthHeader, setCartItems, token } =
    useContext(ShopContext);

  const success = params.get("success");
  const orderId = params.get("orderId");
  const sessionId = params.get("session_id"); // from Stripe

  useEffect(() => {
    // 🛑 WAIT until token is restored from localStorage
    if (!token) return;

    const verifyPayment = async () => {
      try {
        if (success === "true" && sessionId) {
          console.log("Calling:", backendUrl + "/api/order/verifyStripe");

          await axios.post(
            backendUrl + "/api/order/verifyStripe",
            { orderId, session_id: sessionId },
            { headers: getAuthHeader() }
          );

          toast.success("Payment successful 🎉");
          setCartItems({});
          navigate("/orders");
        } else {
          toast.error("Payment cancelled");
          navigate("/cart");
        }
      } catch (error) {
        console.log("Verify Error:", error.response?.data || error.message);
        toast.error("Payment verification failed");
        navigate("/");
      }
    };

    verifyPayment();
  }, [success, orderId, sessionId, token]); // ✅ token added here

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      Verifying payment...
    </div>
  );
};

export default Verify;
