import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "$";
  const delivery_fee = 10;
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState({});
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState("");
  const [cartLoaded, setCartLoaded] = useState(false);

  const navigate = useNavigate();

  /* ================= AUTH HEADER ================= */
  const getAuthHeader = () => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  /* ================= LOGIN HELPER ================= */
  const saveToken = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  /* ================= LOGOUT ================= */
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setCartItems({});
    navigate("/login");
  };

  /* ================= ADD TO CART ================= */
  
   const addToCart = async (itemId, size) => {
  if (!size) {
    toast.error("Select Product Size!");
    return;
  }

  const cartData = structuredClone(cartItems);
  cartData[itemId] ??= {};
  cartData[itemId][size] = (cartData[itemId][size] || 0) + 1;
  setCartItems(cartData);

  // ✅ SHOW SUCCESS POPUP
  toast.success("Product added to cart ✅", {
    position: "top-right",
    autoClose: 2000,
  });

  if (!token) return;

  try {
    await axios.post(
      backendUrl + "/api/cart/add",
      { itemId, size },
      { headers: getAuthHeader() }
    );
  } catch (error) {
    toast.error(error.response?.data?.message || "Cart update failed");
  }
};

  /* ================= UPDATE QUANTITY ================= */
  const updateQuantity = async (itemId, size, quantity) => {
    const cartData = structuredClone(cartItems);
    cartData[itemId][size] = quantity;
    setCartItems(cartData);

    if (!token) return;

    try {
      await axios.post(
        backendUrl + "/api/cart/update",
        { itemId, size, quantity },
        { headers: getAuthHeader() }
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  /* ================= CART COUNT ================= */
  const getCartCount = () => {
    let total = 0;
    for (const items in cartItems) {
      for (const size in cartItems[items]) {
        total += cartItems[items][size];
      }
    }
    return total;
  };

  /* ================= CART AMOUNT (OPTIMIZED) ================= */
  const getCartAmount = () => {
    let total = 0;

    const productMap = Object.fromEntries(
      products.map((p) => [p._id, p])
    );

    for (const id in cartItems) {
      const product = productMap[id];
      if (!product) continue;

      for (const size in cartItems[id]) {
        total += product.price * cartItems[id][size];
      }
    }

    return total;
  };

  /* ================= FETCH PRODUCTS ================= */
  const getProductData = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/product/list`);
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (error) {
      toast.error("Failed to load products");
    }
  };

  /* ================= FETCH USER CART ================= */
  const getUserCart = async () => {
    try {
      const res = await axios.post(
        backendUrl + "/api/cart/get",
        {},
        { headers: getAuthHeader() }
      );

      if (res.data.success) {
        setCartItems(res.data.cartData || {});
      }
    } catch (error) {
      console.error("Cart fetch failed", error);
    } finally {
      setCartLoaded(true);
    }
  };

  /* ================= FETCH USER PROFILE ================= */
  const getUserProfile = async () => {
    try {
      if (!token) return null;

      const res = await axios.get(
        backendUrl + "/api/user/profile",
        { headers: getAuthHeader() }
      );

      return res.data.success ? res.data.user : null;

    } catch (error) {
      console.error("Profile fetch error", error);

      if (error.response?.status === 401) {
        logout();
      }

      return null;
    }
  };

  /* ================= EFFECTS ================= */

  // Load products once
  useEffect(() => {
    getProductData();
  }, []);

  // Restore token on refresh
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  // Fetch cart after token loads
  useEffect(() => {
    if (token) {
      getUserCart();
    } else {
      setCartItems({});
      setCartLoaded(true);
    }
  }, [token]);

  /* ================= CONTEXT PROVIDER ================= */
  return (
    <ShopContext.Provider
      value={{
        products,
        currency,
        delivery_fee,
        search,
        showSearch,
        setSearch,
        setShowSearch,
        cartItems,
        setCartItems,
        addToCart,
        updateQuantity,
        getCartCount,
        getCartAmount,
        navigate,
        backendUrl,
        token,
        setToken: saveToken,
        logout,
        getProductData,
        getUserProfile,
        getAuthHeader,
        cartLoaded,
      }}
    >
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;