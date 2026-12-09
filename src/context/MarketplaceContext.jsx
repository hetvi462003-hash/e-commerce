import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import {
  INITIAL_VENDORS,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_LEDGER,
  INITIAL_ADS,
  INITIAL_REVIEWS,
  INITIAL_COUPONS,
  INITIAL_COMPLAINTS,
  CATEGORIES
} from "../data/mockData";
import api from "../services/api";

export const ORDER_STATUSES = [
  "New",
  "Contacted",
  "Confirmed",
  "Awaiting Payment",
  "Processing",
  "Ready for Collection",
  "Out for Delivery",
  "Completed",
  "Cancelled"
];

export const PAYMENT_STATUSES = [
  "Pending",
  "Partially Paid",
  "Paid",
  "Refunded"
];

export const PAYMENT_METHODS = [
  "Cash on Collection",
  "Cash on Delivery",
  "Local Bank Transfer",
  "Other"
];

export const CENTRAL_MARKETPLACE_WHATSAPP = "13459492299";
export const CENTRAL_MARKETPLACE_PHONE_DISPLAY = "+1 (345) 949-2299";

// Convert any phone (India 10-digit, Cayman 7/10-digit, or international) into WhatsApp wa.me compatible format
export const toWhatsAppWaMeNumber = (phone, defaultNumber = CENTRAL_MARKETPLACE_WHATSAPP) => {
  if (!phone) return defaultNumber;
  const digits = String(phone).replace(/\D/g, "");
  // Indian mobile: 10 digits starting with 6, 7, 8, 9 -> add country code 91
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  // Cayman: 10 digits starting with 345 -> add country code 1
  if (digits.length === 10 && digits.startsWith("345")) {
    return `1${digits}`;
  }
  // Cayman 7 digits
  if (digits.length === 7) {
    return `1345${digits}`;
  }
  // If already prefixed with country code (e.g. 919876543210 or 13459492299)
  if (digits.length >= 11) {
    return digits;
  }
  return digits || defaultNumber;
};

export const formatWhatsAppOrderMessage = ({
  orderId,
  customerName,
  customerPhone,
  customerEmail,
  fulfillmentType,
  deliveryAddress,
  pickupLocation,
  vendorName,
  items,
  totalAmount,
  couponCode,
  discountAmount,
  specialNotes
}) => {
  const itemsList = (items || [])
    .map((item) => `• ${item.qty}x ${item.title} ($${Number(item.price * item.qty).toFixed(2)} KYD)`)
    .join("\n");

  const discountLine = couponCode && discountAmount > 0
    ? `\n*Promo Code (${couponCode}):* -$${Number(discountAmount).toFixed(2)} KYD`
    : "";

  return `*New Order Request - Cayman Marketplace*
Order Ref: #${orderId}
Store: ${vendorName || "Cayman Island Marketplace"}

*Customer Details:*
Name: ${customerName}
Phone: ${customerPhone}
${customerEmail ? `Email: ${customerEmail}\n` : ""}${deliveryAddress ? `Location / Address: ${deliveryAddress}\n` : `Store Location: ${pickupLocation || "Grand Cayman"}\n`}
*Items Ordered:*
${itemsList}${discountLine}

*Total Due:* $${Number(totalAmount).toFixed(2)} KYD
${specialNotes ? `\n*Notes / Requests:* ${specialNotes}\n` : ""}
Please confirm receipt and share order arrangements directly. Thank you!`;
};

const MarketplaceContext = createContext();

export const MarketplaceProvider = ({ children }) => {
  // Roles: 'customer' | 'vendor' | 'admin'
  const [userRole, setUserRole] = useState("customer");

  // Selected Vendor when in Vendor Portal mode
  const [activeVendorId, setActiveVendorId] = useState("v-101");

  const vendorSessionRef = useRef({ userRole: "customer", activeVendorId: "v-101" });
  useEffect(() => {
    vendorSessionRef.current = { userRole, activeVendorId };
  }, [userRole, activeVendorId]);

  // Currency: 'KYD' ($1.00 KYD) | 'USD' ($1.20 USD)
  const [currency, setCurrency] = useState("KYD");
  const KYD_TO_USD_RATE = 1.20;

  // Data States (persisted in localStorage so registrations, approvals, & products survive /admin reloads)
  const [vendors, setVendors] = useState(() => {
    try {
      const saved = localStorage.getItem("cb_vendors_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_VENDORS;
    } catch (e) {
      return INITIAL_VENDORS;
    }
  });
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("cb_products_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_PRODUCTS;
    } catch (e) {
      return INITIAL_PRODUCTS;
    }
  });
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("cayman_marketplace_orders");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem("cb_marketplace_reviews");
      return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
    } catch (e) {
      return INITIAL_REVIEWS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("cb_marketplace_reviews", JSON.stringify(reviews));
    } catch (e) { }
  }, [reviews]);

  const [ledger, setLedger] = useState(INITIAL_LEDGER);
  const [ads, setAds] = useState(INITIAL_ADS);
  const [cart, setCart] = useState([]);

  // Homepage Slider Banners (Recommended Fixed Size: 1440 x 440 px / 16:5 ratio)
  const DEFAULT_HERO_BANNERS = [
    { id: "hb-1", src: "/cayman_promo_hero_banner.jpg", alt: "Grand Cayman Online Shopping Marketplace" },
    { id: "hb-2", src: "/cayman_market_promenade.jpg", alt: "Explore Authentic Local Grand Cayman Stores" },
    { id: "hb-3", src: "/cayman_luxury_hero.jpg", alt: "Island Crafts, Rum Treats & Duty-Free Finds" }
  ];

  const [heroBanners, setHeroBanners] = useState(() => {
    try {
      const saved = localStorage.getItem("cayman_hero_banners_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_HERO_BANNERS;
    } catch (e) {
      return DEFAULT_HERO_BANNERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("cayman_hero_banners_v1", JSON.stringify(heroBanners));
    } catch (e) { }
  }, [heroBanners]);

  // Customer Private Session (Phone & Profile for repeat orders)
  const [customerPhoneSession, setCustomerPhoneSessionState] = useState(() => {
    try {
      return localStorage.getItem("cayman_customer_phone") || "";
    } catch (e) {
      return "";
    }
  });

  const [customerProfile, setCustomerProfileState] = useState(() => {
    try {
      const saved = localStorage.getItem("cayman_customer_profile");
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed?.name?.toLowerCase() === "yash") {
        localStorage.removeItem("cayman_customer_profile");
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  });

  const setCustomerPhoneSession = (phone) => {
    setCustomerPhoneSessionState(phone);
    try {
      if (phone) {
        localStorage.setItem("cayman_customer_phone", phone);
      } else {
        localStorage.removeItem("cayman_customer_phone");
      }
    } catch (e) { }
  };

  const updateCustomerProfile = (profileData) => {
    setCustomerProfileState((prev) => {
      const updated = { ...(prev || {}), ...profileData };
      try {
        localStorage.setItem("cayman_customer_profile", JSON.stringify(updated));
      } catch (e) { }
      return updated;
    });
    if (profileData.phone) {
      setCustomerPhoneSession(profileData.phone);
    } else if (profileData.email && !customerPhoneSession) {
      setCustomerPhoneSession(profileData.email);
    }
  };

  const clearCustomerSession = () => {
    setCustomerPhoneSessionState("");
    setCustomerProfileState(null);
    try {
      localStorage.removeItem("cayman_customer_phone");
      localStorage.removeItem("cayman_customer_profile");
    } catch (e) { }
    showToast("Signed out successfully.");
  };

  // Persistent Amazon-style Customer Login Status
  const isCustomerLoggedIn = Boolean(
    customerPhoneSession ||
    customerProfile?.phone ||
    customerProfile?.email ||
    customerProfile?.name
  );

  const customerDisplayName =
    customerProfile?.name ||
    (customerProfile?.email ? customerProfile.email.split("@")[0] : "") ||
    customerPhoneSession ||
    "Shopper";

  // Global Authentication Modal Control
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalRole, setAuthModalRole] = useState("customer");

  const openAuthModal = (role = "customer") => {
    setAuthModalRole(role);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // Always default clean white light theme (Day/Night toggle removed per client spec)
  const themeMode = "light";
  const isDarkMode = false;
  const setThemeMode = () => {};

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.setAttribute("data-theme", "light");
    try {
      localStorage.removeItem("cb_theme_mode");
    } catch (e) {}
  }, []);

  // Admin Switch: Special Offers Section Visibility
  const [showSpecialOffers, setShowSpecialOffersState] = useState(() => {
    try {
      const saved = localStorage.getItem("cb_show_special_offers");
      return saved === null ? true : JSON.parse(saved);
    } catch (e) {
      return true;
    }
  });

  const toggleSpecialOffers = () => {
    setShowSpecialOffersState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("cb_show_special_offers", JSON.stringify(next));
      } catch (e) {}
      showToast(`Special Offers section ${next ? "enabled (LIVE)" : "hidden from storefront"}.`, "info");
      return next;
    });
  };

  // Admin-Managed Promo / Coupon Codes
  const [coupons, setCoupons] = useState(() => {
    try {
      const saved = localStorage.getItem("cb_coupons");
      return saved ? JSON.parse(saved) : INITIAL_COUPONS;
    } catch (e) {
      return INITIAL_COUPONS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("cb_coupons", JSON.stringify(coupons));
    } catch (e) {}
  }, [coupons]);

  // In-Site Customer-to-Vendor Inquiries / Make an Offer Messages
  const [inquiries, setInquiries] = useState(() => {
    try {
      const saved = localStorage.getItem("cb_inquiries");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("cb_inquiries", JSON.stringify(inquiries));
    } catch (e) {}
  }, [inquiries]);

  // Customer Fraud / Price Mismatch Complaints
  const [complaints, setComplaints] = useState(() => {
    try {
      const saved = localStorage.getItem("cb_complaints");
      return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
    } catch (e) {
      return INITIAL_COMPLAINTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("cb_complaints", JSON.stringify(complaints));
    } catch (e) {}
  }, [complaints]);

  // Fetch live collections from MongoDB on mount & whenever browser tab regains focus
  useEffect(() => {
    const fetchMongoData = async () => {
      try {
        const [vRes, pRes, oRes, lRes, aRes] = await Promise.all([
          api.getVendors(),
          api.getProducts(),
          api.getOrders(),
          api.getLedger(),
          api.getAds()
        ]);

        if (vRes?.success && vRes.data?.length) {
          setVendors((prevLocal) => {
            const remoteMapped = vRes.data.map((v) => ({ ...v, id: v.vendor_id || v.id }));
            const localById = new Map(prevLocal.map((lv) => [lv.id, lv]));
            const merged = remoteMapped.map((rv) => {
              const lv = localById.get(rv.id);
              if (!lv) return rv;
              // Respect admin status transitions from either MongoDB or localStorage (never revert active/blocked/rejected back to pending_approval)
              const resolvedStatus =
                lv.status === "pending_approval" && rv.status && rv.status !== "pending_approval"
                  ? rv.status
                  : (lv.status || rv.status);
              const resolvedVerified =
                Boolean(rv.verified) || (lv.verified !== undefined ? lv.verified : false);
              return {
                ...rv,
                status: resolvedStatus,
                verified: resolvedVerified,
                password: (rv.password && rv.password !== "merchant123") ? rv.password : (lv.password || rv.password || "merchant123"),
                product_limit: rv.product_limit ?? lv.product_limit ?? 25,
                registered_business_name: lv.registered_business_name || rv.registered_business_name,
                email_verified: lv.email_verified ?? rv.email_verified,
                storefront_photo: lv.storefront_photo || rv.storefront_photo,
                storefront_photo_name: lv.storefront_photo_name || rv.storefront_photo_name,
                business_license_copy: lv.business_license_copy || rv.business_license_copy,
                business_license_name: lv.business_license_name || rv.business_license_name
              };
            });
            const remoteIds = new Set(remoteMapped.map((rv) => rv.id));
            const localOnly = prevLocal.filter((lv) => !remoteIds.has(lv.id));
            return [...localOnly, ...merged];
          });
        }
        if (pRes?.success && pRes.data?.length) {
          setProducts((prevLocal) => {
            const remoteMapped = pRes.data.map((p) => ({ ...p, id: p.product_id || p.id }));
            const localById = new Map(prevLocal.map((lp) => [lp.id, lp]));
            const initialById = new Map(INITIAL_PRODUCTS.map((ip) => [ip.id, ip]));
            const merged = remoteMapped.map((rp) => {
              const lp = localById.get(rp.id);
              const ip = initialById.get(rp.id);
              return {
                ...rp,
                featured: lp?.featured ?? rp.featured ?? ip?.featured ?? false,
                is_special_offer: lp?.is_special_offer ?? rp.is_special_offer ?? ip?.is_special_offer ?? false
              };
            });
            const remoteIds = new Set(remoteMapped.map((rp) => rp.id));
            const localOnly = prevLocal.filter((lp) => !remoteIds.has(lp.id));
            return [...localOnly, ...merged];
          });
        }
        if (oRes?.success && oRes.data?.length) {
          setOrders((prevLocal) => {
            const remoteMapped = oRes.data.map((o) => ({ ...o, id: o.order_id || o.id }));
            const remoteIds = new Set(remoteMapped.map((ro) => ro.id));
            const localOnly = prevLocal.filter((lo) => !remoteIds.has(lo.id));
            return [...localOnly, ...remoteMapped];
          });
        }
        if (lRes?.success && lRes.data?.length) {
          setLedger(lRes.data.map((l) => ({ ...l, id: l.ledger_id || l.id })));
        }
        if (aRes?.success && aRes.data?.length) {
          setAds(aRes.data.map((a) => ({ ...a, id: a.ad_id || a.id })));
        }
      } catch (err) {
        console.warn("Backend MongoDB offline or loading, fallback active:", err.message);
      }
    };
    fetchMongoData();
    window.addEventListener("focus", fetchMongoData);
    return () => window.removeEventListener("focus", fetchMongoData);
  }, []);

  // Save orders, vendors, & products to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem("cayman_marketplace_orders", JSON.stringify(orders));
    } catch (e) { }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem("cb_vendors_v1", JSON.stringify(vendors));
    } catch (e) {
      try {
        const compact = vendors.map((v) => ({
          ...v,
          storefront_photo: v.storefront_photo && v.storefront_photo.length > 200000 ? "" : v.storefront_photo,
          business_license_copy: v.business_license_copy && v.business_license_copy.length > 200000 ? "" : v.business_license_copy
        }));
        localStorage.setItem("cb_vendors_v1", JSON.stringify(compact));
      } catch (e2) {}
    }
  }, [vendors]);

  useEffect(() => {
    try {
      localStorage.setItem("cb_products_v1", JSON.stringify(products));
    } catch (e) {}
  }, [products]);

  // Real-time sync across open browser tabs (e.g. Storefront Tab -> /admin Tab)
  useEffect(() => {
    const handleStorageSync = (e) => {
      try {
        if (!e.newValue) return;
        const parsed = JSON.parse(e.newValue);
        if (!Array.isArray(parsed)) return;
        if (e.key === "cb_vendors_v1") setVendors(parsed);
        else if (e.key === "cb_products_v1") setProducts(parsed);
        else if (e.key === "cayman_marketplace_orders") setOrders(parsed);
        else if (e.key === "cb_complaints") setComplaints(parsed);
        else if (e.key === "cb_inquiries") {
          setInquiries(parsed);
          const session = vendorSessionRef.current;
          if (session.userRole === "vendor") {
            const latest = parsed[0];
            if (latest && latest.vendor_id === session.activeVendorId && latest.status === "open") {
              showToast(`New customer message from ${latest.buyer_name} on "${latest.product_title}"!`, "info");
            }
          }
        }
      } catch (err) {}
    };
    window.addEventListener("storage", handleStorageSync);
    return () => window.removeEventListener("storage", handleStorageSync);
  }, []);

  // Toast notifications
  const [toast, setToast] = useState(null);

  const showToast = (text, type = "success") => {
    setToast({ text, type, id: Date.now() });
    setTimeout(() => setToast(null), 4000);
  };

  // Active vendor object
  const activeVendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];

  // Price Formatter Helper
  const formatPrice = (amountInKYD) => {
    const val = Number(amountInKYD) || 0;
    if (currency === "USD") {
      const usdVal = val * KYD_TO_USD_RATE;
      return `$${usdVal.toFixed(2)} USD`;
    }
    return `$${val.toFixed(2)} KYD`;
  };

  // Cart Functions
  const addToCart = (product, selectedVariations = {}, qty = 1) => {
    // Check stock
    if (product.stock_count <= 0) {
      showToast(`Sorry, ${product.title} is currently out of stock!`, "error");
      return;
    }

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && JSON.stringify(item.variations) === JSON.stringify(selectedVariations)
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].qty + qty;
        if (newQty > product.stock_count) {
          showToast(`Cannot add more. Only ${product.stock_count} items available in stock.`, "warning");
          return prev;
        }
        updated[existingIndex].qty = newQty;
        showToast(`Updated quantity for ${product.title}`);
        return updated;
      } else {
        showToast(`Added ${product.title} to your bag!`);
        return [...prev, { product, variations: selectedVariations, qty }];
      }
    });
  };

  const updateCartQty = (index, delta) => {
    setCart((prev) => {
      const updated = [...prev];
      const item = updated[index];
      const newQty = item.qty + delta;

      if (newQty <= 0) {
        updated.splice(index, 1);
      } else if (newQty > item.product.stock_count) {
        showToast(`Only ${item.product.stock_count} units in stock.`, "warning");
        return prev;
      } else {
        updated[index].qty = newQty;
      }
      return updated;
    });
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
    showToast("Item removed from bag.");
  };

  const clearCart = () => setCart([]);

  // Create WhatsApp Checkout Order Flow
  const placeOrder = (orderData) => {
    // orderData: { fulfillment_type, customer_name, customer_phone, customer_email, delivery_address, special_notes }
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderId = `CB-${randomSuffix}`;

    const effectiveFulfillment = orderData.fulfillment_type || (orderData.type === "COD" ? "Island Courier Delivery" : "Store Pickup");

    // Group items by vendor to create distinct sub-orders if multiple vendors in cart
    const vendorGrouped = {};
    cart.forEach((cartItem) => {
      const vId = cartItem.product.vendor_id;
      if (!vendorGrouped[vId]) {
        vendorGrouped[vId] = [];
      }
      vendorGrouped[vId].push(cartItem);
    });

    const newOrdersCreated = [];

    Object.keys(vendorGrouped).forEach((vId, idx) => {
      const itemsList = vendorGrouped[vId];
      const vendorObj = vendors.find((v) => v.id === vId);
      const subOrderId = Object.keys(vendorGrouped).length > 1 ? `${orderId}-${idx + 1}` : orderId;

      const rawSubTotal = itemsList.reduce((acc, curr) => acc + curr.product.price * curr.qty, 0);
      const cartGrandSubtotal = cart.reduce((acc, ci) => acc + ci.product.price * ci.qty, 0) || rawSubTotal || 1;
      const totalCartDiscount = Number(orderData.discount_amount) || 0;
      const subDiscount = totalCartDiscount > 0
        ? Number(((rawSubTotal / cartGrandSubtotal) * totalCartDiscount).toFixed(2))
        : 0;
      const subTotal = Math.max(0, Number((rawSubTotal - subDiscount).toFixed(2)));
      const commRate = 0.00; // 0% Marketplace Commission as requested
      const commissionAmount = 0.00;

      const formattedItems = itemsList.map((ci) => ({
        product_id: ci.product.id,
        title: ci.product.title,
        price: ci.product.price,
        qty: ci.qty,
        variations: ci.variations,
        image: ci.product.images[0],
        vendor_id: vId
      }));

      const waMessage = formatWhatsAppOrderMessage({
        orderId: subOrderId,
        customerName: orderData.customer_name,
        customerPhone: orderData.customer_phone,
        customerEmail: orderData.customer_email,
        fulfillmentType: effectiveFulfillment,
        deliveryAddress: orderData.delivery_address,
        pickupLocation: vendorObj?.address || vendorObj?.store_name,
        vendorName: vendorObj?.store_name || "Cayman Vendor",
        items: formattedItems,
        totalAmount: subTotal,
        couponCode: orderData.coupon_code || "",
        discountAmount: subDiscount,
        specialNotes: orderData.special_notes
      });

      // Target WhatsApp recipient: Directly route to this specific vendor/shopkeeper's WhatsApp phone number!
      let targetWhatsApp = CENTRAL_MARKETPLACE_WHATSAPP;
      if (vendorObj?.phone || vendorObj?.whatsapp_number || vendorObj?.whatsapp) {
        targetWhatsApp = toWhatsAppWaMeNumber(vendorObj.phone || vendorObj.whatsapp_number || vendorObj.whatsapp);
      } else if (orderData.target_whatsapp) {
        targetWhatsApp = toWhatsAppWaMeNumber(orderData.target_whatsapp);
      } else if (orderData.customer_phone) {
        const cleanCust = toWhatsAppWaMeNumber(orderData.customer_phone);
        // If customer entered an Indian number (+91 or 10 digits starting with 6-9), route to customer for live testing!
        if (orderData.country_code === "+91" || (cleanCust.startsWith("91") && cleanCust.length >= 12)) {
          targetWhatsApp = cleanCust;
        }
      }

      const waUrl = `https://wa.me/${targetWhatsApp}?text=${encodeURIComponent(waMessage)}`;

      const newOrder = {
        id: subOrderId,
        order_id: subOrderId,
        customer_name: orderData.customer_name,
        customer_phone: orderData.customer_phone,
        customer_email: orderData.customer_email || "",
        fulfillment_type: effectiveFulfillment,
        type: effectiveFulfillment === "Island Courier Delivery" ? "COD" : "PICKUP",
        vendor_id: vId,
        vendor_name: vendorObj?.store_name || "Cayman Vendor",
        vendor_phone: vendorObj?.phone || "",
        items: formattedItems,
        subtotal_amount: rawSubTotal,
        discount_amount: subDiscount,
        coupon_code: orderData.coupon_code || "",
        total_amount: subTotal,
        commission_amount: commissionAmount,
        currency: "KYD",
        status: "New", // 9 Client statuses: New, Contacted, Confirmed, Awaiting Payment, Processing, Ready for Collection, Out for Delivery, Completed, Cancelled
        payment_status: "Pending", // Pending, Partially Paid, Paid, Refunded
        payment_method: orderData.payment_method || "Direct WhatsApp Arrangement",
        delivery_address: orderData.delivery_address || null,
        pickup_location: vendorObj?.address || `${vendorObj?.district}, Grand Cayman`,
        special_notes: orderData.special_notes || "",
        whatsapp_message: waMessage,
        whatsapp_url: waUrl,
        target_whatsapp: targetWhatsApp,
        created_at: new Date().toISOString()
      };

      // Decrement product inventory
      itemsList.forEach((ci) => {
        setProducts((prevProds) =>
          prevProds.map((p) => {
            if (p.id === ci.product.id) {
              const newStock = Math.max(0, p.stock_count - ci.qty);
              return {
                ...p,
                stock_count: newStock,
                status: newStock === 0 ? "out-of-stock" : p.status
              };
            }
            return p;
          })
        );
      });

      newOrdersCreated.push(newOrder);
    });

    setOrders((prev) => [...newOrdersCreated, ...prev]);
    clearCart();
    showToast(`Order #${orderId} generated! Opening WhatsApp...`, "success");

    // Sync to MongoDB backend in background
    try {
      api.placeOrder({
        order_id: orderId,
        fulfillment_type: effectiveFulfillment,
        type: effectiveFulfillment === "Island Courier Delivery" ? "COD" : "PICKUP",
        customer_name: orderData.customer_name,
        customer_phone: orderData.customer_phone,
        target_whatsapp: orderData.target_whatsapp || targetWhatsApp,
        country_code: orderData.country_code,
        customer_email: orderData.customer_email,
        delivery_address: orderData.delivery_address,
        coupon_code: orderData.coupon_code || "",
        discount_amount: Number(orderData.discount_amount) || 0,
        payment_method: orderData.payment_method || "Direct WhatsApp Arrangement",
        special_notes: orderData.special_notes,
        items: cart.map((ci) => ({
          product_id: ci.product.id,
          title: ci.product.title,
          price: ci.product.price,
          qty: ci.qty,
          variations: ci.variations,
          image: ci.product.images[0],
          vendor_id: ci.product.vendor_id
        }))
      });
    } catch (e) {
      console.warn("Backend order sync error:", e);
    }

    if (orderData.customer_phone) {
      setCustomerPhoneSession(orderData.customer_phone);
    }

    return newOrdersCreated;
  };

  // Vendor & Admin Status and Payment update
  const updateOrderStatus = (orderId, newStatus, paymentStatus, paymentMethod) => {
    let targetOrder = null;

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId || o.order_id === orderId) {
          targetOrder = {
            ...o,
            ...(newStatus ? { status: newStatus } : {}),
            ...(paymentStatus ? { payment_status: paymentStatus } : {}),
            ...(paymentMethod ? { payment_method: paymentMethod } : {})
          };
          return targetOrder;
        }
        return o;
      })
    );

    const statusMsg = newStatus ? `Status: ${newStatus}` : "";
    const payMsg = paymentStatus ? `Payment: ${paymentStatus}` : "";
    showToast(`Order #${orderId} updated! ${statusMsg} ${payMsg}`.trim());

    // Persist status change to MongoDB
    try {
      api.updateOrderStatus(orderId, {
        ...(newStatus ? { status: newStatus } : {}),
        ...(paymentStatus ? { payment_status: paymentStatus } : {}),
        ...(paymentMethod ? { payment_method: paymentMethod } : {})
      });
    } catch (e) { }
  };

  // Backwards-compatible pickup completion helper
  const verifyAndCompletePickup = (pinOrId) => {
    const matchingOrder = orders.find(
      (o) => (o.id === pinOrId || o.order_id === pinOrId || o.pin_code === pinOrId) && o.status !== "Completed" && o.status !== "Cancelled"
    );

    if (!matchingOrder) {
      showToast("Order not found or already completed/cancelled.", "error");
      return false;
    }

    updateOrderStatus(matchingOrder.id, "Completed", "Paid");
    showToast(`Order #${matchingOrder.id} completed successfully!`, "success");
    return true;
  };

  // Vendor Wallet Top-Up
  const topupVendorWallet = (vendorId, amount) => {
    const topAmt = Number(amount);
    if (!topAmt || topAmt <= 0) return;

    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          const newBal = Number((v.wallet_balance + topAmt).toFixed(2));
          return {
            ...v,
            wallet_balance: newBal,
            status: "active" // Re-enable if suspended
          };
        }
        return v;
      })
    );

    const ledgerEntry = {
      id: `LED-${Math.floor(1000 + Math.random() * 9000)}`,
      vendor_id: vendorId,
      type: "DEPOSIT",
      description: `Vendor Credit Top-Up via Card/Bank Transfer`,
      amount: topAmt,
      order_id: null,
      created_at: new Date().toISOString()
    };
    setLedger((prev) => [ledgerEntry, ...prev]);

    showToast(`Successfully added $${topAmt.toFixed(2)} KYD to vendor wallet!`, "success");

    // Persist wallet top-up in MongoDB
    try {
      api.topupWallet(vendorId, topAmt);
    } catch (e) { }
  };

  // Add / Edit Product
  const saveProduct = async (productData) => {
    if (productData.id) {
      // Edit
      setProducts((prev) => prev.map((p) => (p.id === productData.id ? { ...p, ...productData } : p)));
      showToast(`Updated product: ${productData.title}`);
      try {
        await api.updateProduct(productData.id, productData);
      } catch (e) {}
    } else {
      // Add
      const newId = `p-${Date.now()}`;
      const newProd = {
        ...productData,
        id: newId,
        product_id: newId,
        price_usd: Number((productData.price * KYD_TO_USD_RATE).toFixed(2)),
        status: productData.stock_count > 0 ? "active" : "out-of-stock"
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast(`Added new product: ${productData.title}`);
      try {
        await api.createProduct(newProd);
      } catch (e) {}
    }
  };

  // Delete Product
  const deleteProduct = async (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast("Product deleted from store catalog.", "info");
    try {
      await api.deleteProduct(productId);
    } catch (e) {}
  };

  // Register a new Vendor Store (Subject to SuperAdmin Approval)
  const registerVendor = async (newVendorData) => {
    const newId = `v-${Date.now()}`;
    const newVendor = {
      id: newId,
      vendor_id: newId,
      store_name: newVendorData.store_name,
      slug: (newVendorData.store_name || "store").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      store_type: newVendorData.store_type || "Island Boutique",
      owner_name: newVendorData.owner_name || "Artisan Merchant",
      phone: newVendorData.phone || "+1 (345) 949-0000",
      email: newVendorData.email || `${(newVendorData.store_name || "store").toLowerCase().replace(/[^a-z0-9]/g, "")}@caymanmarketplace.ky`,
      password: newVendorData.password || "merchant123",
      district: newVendorData.district || "Georgetown",
      address: newVendorData.address || `${newVendorData.district || "Georgetown"}, Grand Cayman`,
      rating: 5.0,
      review_count: 0,
      verified: Boolean(newVendorData.verified),
      whatsapp_verified: Boolean(newVendorData.whatsapp_verified),
      email_verified: Boolean(newVendorData.email_verified),
      registered_business_name: newVendorData.registered_business_name || newVendorData.store_name,
      storefront_photo: newVendorData.storefront_photo || "",
      storefront_photo_name: newVendorData.storefront_photo_name || "",
      business_license_copy: newVendorData.business_license_copy || "",
      business_license_name: newVendorData.business_license_name || "",
      product_limit: Number(newVendorData.product_limit) || 20,
      bio: newVendorData.bio || "Locally crafted Caribbean goods and island souvenirs.",
      specialty: newVendorData.specialty || "Artisanal Island Crafts",
      photo: newVendorData.photo || "/cayman_market_promenade.jpg",
      logo: newVendorData.logo || "https://images.unsplash.com/photo-1541643600914-78b084683601?w=150&auto=format&fit=crop&q=80",
      wallet_balance: 0.0,
      commission_rate: 0.00,
      status: newVendorData.status || "pending_approval",
      operating_hours: newVendorData.operating_hours || "Mon - Sat (9:00 AM - 6:00 PM)",
      accepts_pickup: true,
      accepts_cod: true,
      applied_at: new Date().toISOString()
    };

    setVendors((prev) => [newVendor, ...prev]);
    setActiveVendorId(newId);
    showToast(`⏳ Application Submitted! "${newVendor.store_name}" is pending SuperAdmin review.`, "info");

    try {
      const res = await api.registerVendor(newVendor);
      if (res?.success && res.data) {
        const synced = {
          ...newVendor,
          ...res.data,
          id: res.data.vendor_id || newId,
          status: res.data.status || newVendor.status
        };
        setVendors((prev) => prev.map((v) => (v.id === newId ? synced : v)));
        return synced;
      }
    } catch (e) {
      console.warn("Backend vendor registration fallback:", e);
    }

    return newVendor;
  };

  // Approve Pending Vendor (Admin)
  const approveVendor = async (vendorId) => {
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId || v.vendor_id === vendorId
          ? { ...v, status: "active", verified: true }
          : v
      )
    );
    showToast("🎉 Store approved! Store is now officially LIVE in the Island Directory.", "success");
    try {
      await api.updateVendor(vendorId, { status: "active", verified: true });
    } catch (e) {
      console.warn("Backend approveVendor fallback:", e);
    }
  };

  // Reject Vendor Application (Admin)
  const rejectVendor = async (vendorId) => {
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId || v.vendor_id === vendorId
          ? { ...v, status: "rejected", verified: false }
          : v
      )
    );
    showToast("Vendor application rejected.", "warning");
    try {
      await api.updateVendor(vendorId, { status: "rejected", verified: false });
    } catch (e) {
      console.warn("Backend rejectVendor fallback:", e);
    }
  };


  // Vendor Profile update
  const updateVendorProfile = (vendorId, updatedFields) => {
    setVendors((prev) =>
      prev.map((v) => (v.id === vendorId ? { ...v, ...updatedFields } : v))
    );
    showToast("Store Profile updated successfully!");

    // Persist profile updates in MongoDB
    try {
      api.updateVendor(vendorId, updatedFields);
    } catch (e) { }
  };

  // Create Ad Campaign
  const createAdCampaign = (adData) => {
    const newAd = {
      id: `ad-${Date.now()}`,
      vendor_id: activeVendorId,
      vendor_name: activeVendor?.store_name || "Cayman Vendor",
      impressions: 0,
      clicks: 0,
      status: "active",
      ...adData
    };
    setAds((prev) => [newAd, ...prev]);
    showToast("New Sponsored Campaign created successfully!");
  };

  // 48-Hour Hold Expiry Helper
  const getHoldExpiryInfo = (order) => {
    if (!order || order.type !== "PICKUP" || order.status === "Completed" || order.status === "Cancelled") {
      return null;
    }
    const orderCreatedAt = new Date(order.created_at || order.createdAt || Date.now()).getTime();
    const expiryTime = orderCreatedAt + 48 * 60 * 60 * 1000;
    const now = Date.now();
    const diff = expiryTime - now;

    if (diff <= 0) {
      return { isExpired: true, text: "Hold Expired (Ready to Restock)", hoursLeft: 0, minutesLeft: 0 };
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return {
      isExpired: false,
      text: `${hours}h ${minutes}m hold remaining`,
      hoursLeft: hours,
      minutesLeft: minutes,
      isUrgent: hours < 6
    };
  };

  // Auto-Expire or Manual Cancel Expired Hold & Restock Inventory
  const cancelAndRestockHold = (orderId) => {
    const orderToCancel = orders.find((o) => o.id === orderId);
    if (!orderToCancel) return;

    // Restore stock for all items
    setProducts((prev) =>
      prev.map((p) => {
        const matchingItem = orderToCancel.items?.find((it) => (it.product_id || it.id) === p.id);
        if (matchingItem) {
          const restoredStock = (p.stock_count || 0) + matchingItem.qty;
          return {
            ...p,
            stock_count: restoredStock,
            status: restoredStock > 0 ? "active" : p.status
          };
        }
        return p;
      })
    );

    updateOrderStatus(orderId, "Cancelled");
    showToast(`Order #${orderId} cancelled & inventory automatically restocked.`, "info");
  };

  // Submit Verified Buyer Review
  const submitProductReview = (orderId, productId, reviewData) => {
    const { rating, comment, customerName, vendorId } = reviewData;
    const prod = products.find((p) => p.id === productId);
    const ven = vendors.find((v) => v.id === (vendorId || prod?.vendor_id) || v.vendor_id === (vendorId || prod?.vendor_id));

    const newReview = {
      id: `rev-${Date.now()}`,
      order_id: orderId,
      product_id: productId,
      product_title: prod?.title || "Island Artisan Creation",
      vendor_id: vendorId || prod?.vendor_id || "v-101",
      vendor_name: ven?.store_name || prod?.vendor_name || "Cayman Store",
      district: ven?.district || "Grand Cayman",
      author: customerName || "Verified Buyer",
      rating: Number(rating),
      comment: comment.trim(),
      created_at: new Date().toISOString(),
      verified_purchase: true,
      vendor_reply: null,
      is_flagged: false,
      flag_reason: null,
      status: "published"
    };

    // 1. Add to global reviews list
    setReviews((prev) => [newReview, ...prev]);

    // 2. Mark order as reviewed
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, is_reviewed: true, review_rating: rating } : o))
    );

    // 3. Update Product rating and review count
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const currentCount = p.reviews_count || p.review_count || 1;
          const currentRating = p.rating || 5.0;
          const newCount = currentCount + 1;
          const newRating = Number(((currentRating * currentCount + rating) / newCount).toFixed(1));
          return {
            ...p,
            rating: newRating,
            reviews_count: newCount,
            reviews: [
              ...(p.reviews || []),
              newReview
            ]
          };
        }
        return p;
      })
    );

    // 4. Update Vendor review count & rating
    if (vendorId || prod?.vendor_id) {
      const targetVId = vendorId || prod?.vendor_id;
      setVendors((prev) =>
        prev.map((v) => {
          if (v.id === targetVId || v.vendor_id === targetVId) {
            const currentCount = v.reviews_count || v.review_count || 1;
            const currentRating = v.rating || 4.9;
            const newCount = currentCount + 1;
            const newRating = Number(((currentRating * currentCount + rating) / newCount).toFixed(1));
            return {
              ...v,
              rating: newRating,
              reviews_count: newCount,
              review_count: newCount
            };
          }
          return v;
        })
      );
    }

    showToast(`Thank you! Your verified ${rating}-star review has been published.`, "success");
  };

  // Vendor: Reply to a review
  const vendorReplyToReview = (reviewId, replyText) => {
    if (!replyText || !replyText.trim()) {
      showToast("Please enter a reply message.", "warning");
      return;
    }
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            vendor_reply: {
              text: replyText.trim(),
              replied_at: new Date().toISOString()
            }
          };
        }
        return r;
      })
    );
    showToast("Official store reply published to storefront.", "success");
  };

  // Vendor: Flag / dispute an unfair or fake review to Admin
  const vendorReportReview = (reviewId, reason) => {
    if (!reason || !reason.trim()) {
      showToast("Please provide a reason for the report.", "warning");
      return;
    }
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            is_flagged: true,
            flag_reason: reason.trim()
          };
        }
        return r;
      })
    );
    showToast("Review reported to Admin moderation team.", "warning");
  };

  // Admin: Delete review & recalculate ratings
  const adminDeleteReview = (reviewId) => {
    const targetRev = reviews.find((r) => r.id === reviewId);
    if (!targetRev) return;

    const remainingReviews = reviews.filter((r) => r.id !== reviewId);
    setReviews(remainingReviews);

    // Recalculate product rating
    if (targetRev.product_id) {
      const prodRevs = remainingReviews.filter((r) => r.product_id === targetRev.product_id && r.status === "published");
      const pCount = prodRevs.length;
      const pRating = pCount > 0
        ? Number((prodRevs.reduce((acc, r) => acc + r.rating, 0) / pCount).toFixed(1))
        : 5.0;

      setProducts((prev) =>
        prev.map((p) => p.id === targetRev.product_id ? { ...p, rating: pRating, reviews_count: pCount } : p)
      );
    }

    // Recalculate vendor rating
    if (targetRev.vendor_id) {
      const venRevs = remainingReviews.filter((r) => r.vendor_id === targetRev.vendor_id && r.status === "published");
      const vCount = venRevs.length;
      const vRating = vCount > 0
        ? Number((venRevs.reduce((acc, r) => acc + r.rating, 0) / vCount).toFixed(1))
        : 5.0;

      setVendors((prev) =>
        prev.map((v) => (v.id === targetRev.vendor_id || v.vendor_id === targetRev.vendor_id)
          ? { ...v, rating: vRating, reviews_count: vCount, review_count: vCount }
          : v
        )
      );
    }

    showToast("Review removed & platform ratings recalculated.", "info");
  };

  // Admin: Dismiss vendor flag
  const adminDismissFlag = (reviewId) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            is_flagged: false,
            flag_reason: null
          };
        }
        return r;
      })
    );
    showToast("Dispute resolved: Review kept active.", "success");
  };

  // Admin: Update / Edit Customer Review
  const adminUpdateReview = (reviewId, updatedData) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            ...updatedData
          };
        }
        return r;
      })
    );
    showToast("Review updated successfully by Admin.", "success");
  };

  // Bulk Product Import for Vendors
  const saveBulkProducts = (productsList) => {
    if (!productsList || !productsList.length) return 0;
    const newProds = productsList.map((p, idx) => ({
      ...p,
      id: p.id || `p-${Date.now()}-${idx}`,
      price_usd: Number(((Number(p.price) || 0) * KYD_TO_USD_RATE).toFixed(2)),
      price: Number(p.price) || 0,
      stock_count: Number(p.stock_count) || 1,
      status: (Number(p.stock_count) || 1) > 0 ? "active" : "out-of-stock",
      created_at: new Date().toISOString()
    }));
    setProducts((prev) => [...newProds, ...prev]);
    showToast(`Successfully bulk imported ${newProds.length} products!`, "success");
    return newProds.length;
  };

  // Toggle Vendor Verified Status (Admin)
  const toggleVendorVerification = async (vId) => {
    let nextVerified = true;
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vId || v.vendor_id === vId) {
          nextVerified = !v.verified;
          return { ...v, verified: nextVerified };
        }
        return v;
      })
    );
    showToast(`Vendor verification status updated.`);
    try {
      await api.updateVendor(vId, { verified: nextVerified });
    } catch (e) {
      console.warn("Backend toggleVendorVerification fallback:", e);
    }
  };

  // Admin: Block / Unblock Vendor (from Fraud / Complaint Oversight)
  const blockVendor = async (vendorId, reason = "Suspended by SuperAdmin due to customer complaint") => {
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId || v.vendor_id === vendorId
          ? { ...v, status: "blocked", block_reason: reason, blocked_at: new Date().toISOString() }
          : v
      )
    );
    showToast("Vendor has been BLOCKED and hidden from the public marketplace.", "warning");
    try {
      await api.updateVendor(vendorId, { status: "blocked", block_reason: reason });
    } catch (e) {}
  };

  const unblockVendor = async (vendorId) => {
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId || v.vendor_id === vendorId
          ? { ...v, status: "active", block_reason: null }
          : v
      )
    );
    showToast("Vendor unblocked and restored to active storefront.", "success");
    try {
      await api.updateVendor(vendorId, { status: "active" });
    } catch (e) {}
  };

  // Admin: Toggle Featured Status for Homepage "Featured" Section (Max 10 Products)
  const toggleProductFeatured = (productId) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const currentlyFeatured = Boolean(target.featured);
    if (!currentlyFeatured) {
      const currentCount = products.filter((p) => p.featured).length;
      if (currentCount >= 10) {
        showToast("Maximum 10 Featured products allowed on the Homepage. Uncheck one first.", "warning");
        return;
      }
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, featured: !currentlyFeatured } : p))
    );
    try {
      api.updateProduct(productId, { featured: !currentlyFeatured, is_featured: !currentlyFeatured });
    } catch (e) {}
    showToast(
      !currentlyFeatured
        ? `"${target.title}" added to Homepage Featured section!`
        : `"${target.title}" removed from Featured section.`,
      "success"
    );
  };

  // Admin: Toggle Special Offer Status for Homepage "Special Offers" Section
  const toggleProductSpecialOffer = (productId) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const currentlyOffer = Boolean(target.is_special_offer);
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, is_special_offer: !currentlyOffer } : p))
    );
    try {
      api.updateProduct(productId, { is_special_offer: !currentlyOffer });
    } catch (e) {}
    showToast(
      !currentlyOffer
        ? `"${target.title}" added to Special Offers!`
        : `"${target.title}" removed from Special Offers.`,
      "success"
    );
  };

  // Promo / Coupon Code Actions
  const addCoupon = (couponData) => {
    const cleanCode = (couponData.code || "").trim().toUpperCase();
    if (!cleanCode) return null;
    const newCpn = {
      id: `cpn-${Date.now()}`,
      code: cleanCode,
      discount_type: couponData.discount_type || "percent",
      discount_value: Number(couponData.discount_value) || 10,
      min_order: Number(couponData.min_order) || 0,
      vendor_id: couponData.vendor_id || "all",
      vendor_name: couponData.vendor_name || "All Stores (Platform-Wide)",
      active: true,
      description: couponData.description || "",
      created_at: new Date().toISOString()
    };
    setCoupons((prev) => [newCpn, ...prev]);
    showToast(`Coupon code "${cleanCode}" created!`, "success");
    return newCpn;
  };

  const toggleCoupon = (couponId) => {
    setCoupons((prev) => prev.map((c) => (c.id === couponId ? { ...c, active: !c.active } : c)));
    showToast("Coupon status updated.", "info");
  };

  const deleteCoupon = (couponId) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    showToast("Coupon removed.", "info");
  };

  const addHeroBanner = (bannerData) => {
    if (!bannerData?.src) return;
    const newBanner = {
      id: `hb-${Date.now()}`,
      src: bannerData.src,
      alt: (bannerData.alt || "Cayman Marketplace Feature Banner").trim()
    };
    setHeroBanners((prev) => [...prev, newBanner]);
    showToast("New hero banner slide added (1440 x 440 px)!", "success");
  };

  const deleteHeroBanner = (bannerId) => {
    if (heroBanners.length <= 1) {
      showToast("At least 1 homepage hero banner must remain active.", "warning");
      return;
    }
    setHeroBanners((prev) => prev.filter((b) => b.id !== bannerId));
    showToast("Hero banner slide removed.", "info");
  };

  const validateCoupon = (code, subtotal, cartItems = []) => {
    const cleanCode = (code || "").trim().toUpperCase();
    if (!cleanCode) return { valid: false, message: "Please enter a promo code." };
    const matched = coupons.find((c) => c.code.toUpperCase() === cleanCode);
    if (!matched || !matched.active) {
      return { valid: false, message: "Invalid or expired promo code." };
    }
    if (matched.min_order && subtotal < matched.min_order) {
      return { valid: false, message: `Minimum order of CI$${Number(matched.min_order).toFixed(2)} required for ${matched.code}.` };
    }
    let eligibleAmount = subtotal;
    if (matched.vendor_id && matched.vendor_id !== "all") {
      eligibleAmount = cartItems
        .filter((ci) => ci.product?.vendor_id === matched.vendor_id)
        .reduce((sum, ci) => sum + ci.product.price * ci.qty, 0);
      if (eligibleAmount <= 0) {
        return { valid: false, message: `Code ${matched.code} applies only to ${matched.vendor_name}.` };
      }
    }
    const discountAmount = matched.discount_type === "percent"
      ? Number(((eligibleAmount * matched.discount_value) / 100).toFixed(2))
      : Math.min(eligibleAmount, Number(matched.discount_value) || 0);

    return { valid: true, coupon: matched, discountAmount };
  };

  // In-Site Customer-to-Vendor Inquiry / Make an Offer Chat
  const sendInquiry = (inquiryData) => {
    const vendorObj = vendors.find((v) => v.id === inquiryData.vendorId);
    const newInquiry = {
      id: `INQ-${Date.now()}`,
      product_id: inquiryData.productId,
      product_title: inquiryData.productTitle,
      product_price: inquiryData.productPrice,
      vendor_id: inquiryData.vendorId,
      vendor_name: inquiryData.vendorName || vendorObj?.store_name || "Cayman Vendor",
      vendor_email: vendorObj?.email || "",
      buyer_name: inquiryData.buyerName || customerDisplayName || "Shopper",
      buyer_contact: inquiryData.buyerContact || customerPhoneSession || customerProfile?.email || "",
      offer_price: inquiryData.offerPrice ? Number(inquiryData.offerPrice) : null,
      status: "open",
      email_notified: true,
      created_at: new Date().toISOString(),
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: "customer",
          sender_name: inquiryData.buyerName || customerDisplayName || "Shopper",
          text: inquiryData.message,
          offer_price: inquiryData.offerPrice ? Number(inquiryData.offerPrice) : null,
          timestamp: new Date().toISOString()
        }
      ]
    };
    setInquiries((prev) => [newInquiry, ...prev]);
    showToast(
      `Message sent to ${newInquiry.vendor_name}! Email notification dispatched to ${vendorObj?.email || "merchant"}.`,
      "success"
    );
    return newInquiry;
  };

  const replyToInquiry = (inquiryId, senderRole, text) => {
    if (!text || !text.trim()) return;
    setInquiries((prev) =>
      prev.map((inq) => {
        if (inq.id !== inquiryId) return inq;
        return {
          ...inq,
          status: senderRole === "vendor" ? "replied" : "open",
          messages: [
            ...(inq.messages || []),
            {
              id: `msg-${Date.now()}`,
              sender: senderRole,
              sender_name: senderRole === "vendor" ? inq.vendor_name : inq.buyer_name,
              text: text.trim(),
              timestamp: new Date().toISOString()
            }
          ]
        };
      })
    );
    showToast(
      senderRole === "vendor"
        ? "Reply sent to customer!"
        : "Follow-up sent! Vendor notified via email.",
      "success"
    );
  };

  // Customer Fraud / Price Mismatch Complaints
  const submitComplaint = (complaintData) => {
    const newComplaint = {
      id: `CMP-${Math.floor(1000 + Math.random() * 9000)}`,
      vendor_id: complaintData.vendorId,
      vendor_name: complaintData.vendorName || "Cayman Store",
      product_id: complaintData.productId || "",
      product_title: complaintData.productTitle || "",
      order_id: complaintData.orderId || "",
      reporter_name: complaintData.reporterName || customerDisplayName || "Verified User",
      reporter_contact: complaintData.reporterContact || customerPhoneSession || customerProfile?.email || "",
      reason: complaintData.reason || "Price Mismatch / Misleading Listing",
      details: complaintData.details || "",
      status: "pending",
      created_at: new Date().toISOString()
    };
    setComplaints((prev) => [newComplaint, ...prev]);
    showToast(`Complaint #${newComplaint.id} submitted to SuperAdmin for immediate investigation.`, "warning");
    return newComplaint;
  };

  const resolveComplaint = (complaintId, action = "resolved") => {
    const target = complaints.find((c) => c.id === complaintId);
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? { ...c, status: action, resolved_at: new Date().toISOString() }
          : c
      )
    );
    if (action === "blocked" && target?.vendor_id) {
      blockVendor(target.vendor_id, `Blocked due to complaint #${complaintId}: ${target.reason}`);
    } else {
      showToast(`Complaint #${complaintId} marked as ${action}.`, "info");
    }
  };

  return (
    <MarketplaceContext.Provider
      value={{
        userRole,
        setUserRole,
        activeVendorId,
        setActiveVendorId,
        activeVendor,
        currency,
        setCurrency,
        formatPrice,
        vendors,
        products,
        orders,
        ledger,
        ads,
        reviews,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        verifyAndCompletePickup,
        topupVendorWallet,
        registerVendor,
        approveVendor,
        rejectVendor,
        saveProduct,
        deleteProduct,
        updateVendorProfile,
        createAdCampaign,
        toggleVendorVerification,
        customerPhoneSession,
        setCustomerPhoneSession,
        customerProfile,
        updateCustomerProfile,
        clearCustomerSession,
        isCustomerLoggedIn,
        customerDisplayName,
        getHoldExpiryInfo,
        cancelAndRestockHold,
        submitProductReview,
        vendorReplyToReview,
        vendorReportReview,
        adminDeleteReview,
        adminDismissFlag,
        adminUpdateReview,
        saveBulkProducts,
        toast,
        showToast,
        isAuthModalOpen,
        authModalRole,
        openAuthModal,
        closeAuthModal,
        themeMode,
        setThemeMode,
        isDarkMode,
        showSpecialOffers,
        toggleSpecialOffers,
        coupons,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        validateCoupon,
        inquiries,
        sendInquiry,
        replyToInquiry,
        complaints,
        submitComplaint,
        resolveComplaint,
        blockVendor,
        unblockVendor,
        toggleProductFeatured,
        toggleProductSpecialOffer,
        heroBanners,
        addHeroBanner,
        deleteHeroBanner,
        categories: CATEGORIES,
        ORDER_STATUSES,
        PAYMENT_STATUSES,
        PAYMENT_METHODS,
        CENTRAL_MARKETPLACE_WHATSAPP,
        CENTRAL_MARKETPLACE_PHONE_DISPLAY,
        formatWhatsAppOrderMessage,
        toWhatsAppWaMeNumber
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => useContext(MarketplaceContext);
