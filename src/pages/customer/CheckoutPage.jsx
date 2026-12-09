import React, { useState, useEffect } from "react";
import { useMarketplace } from "../../context/MarketplaceContext";
import {
  ShoppingBag,
  Store,
  Truck,
  MapPin,
  Phone,
  User,
  Mail,
  ArrowRight,
  MessageSquare,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Clock,
  ArrowLeft,
  Lock
} from "lucide-react";

export default function CheckoutPage({ setActiveTab }) {
  const {
    cart,
    placeOrder,
    validateCoupon,
    showToast,
    customerPhoneSession,
    customerProfile,
    isCustomerLoggedIn,
    customerDisplayName,
    openAuthModal
  } = useMarketplace();

  // Form Fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [district, setDistrict] = useState("Seven Mile Beach");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");

  // Coupon / Promo Code state
  const [promoInput, setPromoInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { coupon, discountAmount }
  const [promoError, setPromoError] = useState("");

  // Post-submission WhatsApp Modal state
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  // Phone auto-formatter for Cayman 7 digits
  const handlePhoneChange = (e) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (raw.length <= 3) {
      setCustomerPhone(raw);
    } else if (raw.length <= 7) {
      setCustomerPhone(`${raw.slice(0, 3)}-${raw.slice(3)}`);
    } else {
      const trimmed = raw.slice(0, 7);
      setCustomerPhone(`${trimmed.slice(0, 3)}-${trimmed.slice(3)}`);
    }
  };

  // Pre-fill registered customer details
  useEffect(() => {
    if (isCustomerLoggedIn) {
      if (!customerName && (customerProfile?.name || (customerDisplayName && customerDisplayName !== "Shopper"))) {
        setCustomerName(customerProfile?.name || customerDisplayName);
      }
      if (!customerPhone) {
        const rawNum = customerProfile?.phone || customerPhoneSession || "";
        const cleanDigits = rawNum.replace(/\D/g, "").slice(-7);
        if (cleanDigits.length === 7) {
          setCustomerPhone(`${cleanDigits.slice(0, 3)}-${cleanDigits.slice(3)}`);
        } else if (cleanDigits) {
          setCustomerPhone(cleanDigits);
        }
      }
      if (!customerEmail && customerProfile?.email) {
        setCustomerEmail(customerProfile.email);
      }
    }
  }, [isCustomerLoggedIn, customerProfile, customerDisplayName, customerPhoneSession]);

  if (cart.length === 0 && !confirmedOrder) {
    return (
      <div style={{ background: "#F8FAFC", minHeight: "80vh", padding: "4rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          background: "#FFFFFF",
          border: "1px solid #E5E7EB",
          borderRadius: "16px",
          padding: "3.5rem 2.5rem",
          textAlign: "center",
          maxWidth: "480px"
        }}>
          <ShoppingBag size={48} color="#94A3B8" style={{ marginBottom: "1rem" }} />
          <h2 style={{ color: "#111827", fontSize: "1.4rem", fontWeight: 800, marginBottom: "0.5rem" }}>
            Your Shopping Cart is Empty
          </h2>
          <p style={{ color: "#64748B", fontSize: "0.9rem", marginBottom: "1.75rem" }}>
            Add your favorite items from Grand Cayman shops before proceeding to checkout.
          </p>
          <button
            onClick={() => setActiveTab("categories")}
            style={{
              background: "#0F172A",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "999px",
              padding: "0.75rem 1.75rem",
              fontSize: "0.92rem",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Explore Catalog
          </button>
        </div>
      </div>
    );
  }

  const grandTotalKYD = cart.reduce((acc, item) => acc + item.product.price * item.qty, 0);
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const finalTotalDue = Math.max(0, Number((grandTotalKYD - discountAmount).toFixed(2)));

  const handleApplyPromo = () => {
    setPromoError("");
    if (!validateCoupon) return;
    const res = validateCoupon(promoInput, grandTotalKYD, cart);
    if (!res.valid) {
      setPromoError(res.message);
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon({ coupon: res.coupon, discountAmount: res.discountAmount });
    showToast(`Promo code ${res.coupon.code} applied (-CI$${res.discountAmount.toFixed(2)})!`, "success");
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();

    if (!isCustomerLoggedIn) {
      showToast("Mandatory Registration: Please sign in or register to complete your order.", "warning");
      if (openAuthModal) openAuthModal("customer");
      return;
    }

    if (!customerName.trim()) {
      showToast("Please enter your full name.", "warning");
      return;
    }

    const digitsOnly = customerPhone.replace(/\D/g, "");
    if (!digitsOnly || digitsOnly.length < 7) {
      showToast("Please enter a valid 7-digit Grand Cayman phone number (e.g. 949-2299).", "warning");
      return;
    }

    const local7 = digitsOnly.slice(-7);
    const formattedPhone = `+1 (345) ${local7.slice(0, 3)}-${local7.slice(3)}`;

    const fullAddress = deliveryAddress.trim()
      ? `${deliveryAddress.trim()} (${district}, Grand Cayman)`
      : `${district}, Grand Cayman`;

    const createdOrders = placeOrder({
      fulfillment_type: "Direct WhatsApp",
      type: "PICKUP",
      customer_name: customerName.trim(),
      customer_phone: formattedPhone,
      country_code: "+1345",
      customer_email: customerEmail.trim(),
      delivery_address: fullAddress,
      coupon_code: appliedCoupon?.coupon?.code || "",
      discount_amount: discountAmount,
      special_notes: specialNotes.trim()
    });

    if (createdOrders && createdOrders.length > 0) {
      const primaryOrder = createdOrders[0];
      setConfirmedOrder(primaryOrder);

      if (primaryOrder.whatsapp_url) {
        try {
          window.open(primaryOrder.whatsapp_url, "_blank");
        } catch (err) {
          console.warn("Popup blocked or mobile tab switch needed");
        }
      }
    }
  };

  const handleCopyMessage = () => {
    if (confirmedOrder?.whatsapp_message) {
      navigator.clipboard.writeText(confirmedOrder.whatsapp_message);
      setCopied(true);
      showToast("Order message copied to clipboard!", "success");
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div style={{ background: "#F8FAFC", minHeight: "85vh", padding: "2.5rem 0 5rem" }}>
      
      {/* 🟢 ORDER SUBMISSION CONFIRMATION MODAL */}
      {confirmedOrder && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(15, 23, 42, 0.7)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "20px",
              padding: "2.25rem",
              maxWidth: "520px",
              width: "100%",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              animation: "modalPopIn 0.3s ease-out"
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: "#DCFCE7",
                  color: "#16A34A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1rem"
                }}
              >
                <CheckCircle2 size={34} />
              </div>
              <h2 style={{ fontSize: "1.45rem", fontWeight: 800, color: "#111827", margin: 0 }}>
                Order #{confirmedOrder.id} Placed!
              </h2>
              <p style={{ color: "#4B5563", fontSize: "0.88rem", marginTop: "0.35rem" }}>
                Thank you, <strong>{confirmedOrder.customer_name}</strong>! Your order details have been prepared for WhatsApp confirmation.
              </p>
            </div>

            <div style={{ background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: "12px", padding: "1rem", marginBottom: "1.25rem", fontSize: "0.85rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ color: "#64748B" }}>Total Amount:</span>
                <strong style={{ color: "#111827" }}>CI${confirmedOrder.total_amount.toFixed(2)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ color: "#64748B" }}>Merchant Store:</span>
                <strong style={{ color: "#00A896" }}>{confirmedOrder.vendor_name}</strong>
              </div>
              {confirmedOrder.vendor_phone && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                  <span style={{ color: "#64748B" }}>Direct Shop WhatsApp:</span>
                  <strong style={{ color: "#16A34A" }}>{confirmedOrder.vendor_phone}</strong>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748B" }}>Destination:</span>
                <strong style={{ color: "#111827" }}>Grand Cayman</strong>
              </div>
            </div>

            {/* SOW Requirement: Clear notice that customer must press Send */}
            <div style={{ background: "#FEF3C7", border: "1px solid #FCD34D", borderRadius: "10px", padding: "0.75rem 0.85rem", marginBottom: "1.25rem", fontSize: "0.8rem", color: "#92400E", textAlign: "left", display: "flex", gap: "0.55rem", alignItems: "flex-start" }}>
              <span style={{ fontSize: "1.1rem", lineHeight: 1 }}>📲</span>
              <div>
                <strong>Important:</strong> Please make sure to press <strong>Send</strong> in WhatsApp. Opening WhatsApp alone does not send or confirm receipt of your order.
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <a
                href={confirmedOrder.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: "#25D366",
                  color: "#FFFFFF",
                  textDecoration: "none",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  padding: "0.85rem 1.25rem",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem"
                }}
              >
                <MessageSquare size={18} />
                <span>Open WhatsApp to Confirm Order</span>
                <ExternalLink size={15} />
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                style={{
                  background: copied ? "#F0FDF4" : "#FFFFFF",
                  border: "1px solid #D1D5DB",
                  color: copied ? "#16A34A" : "#374151",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.45rem",
                  cursor: "pointer"
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? "Copied to Clipboard!" : "Copy WhatsApp Order Text"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  setActiveTab("my-orders");
                }}
                style={{
                  background: "#0F172A",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "10px",
                  border: "none",
                  cursor: "pointer",
                  marginTop: "0.25rem"
                }}
              >
                View in My Orders ➔
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="container" style={{ maxWidth: "1420px", margin: "0 auto", padding: "0 1.25rem" }}>
        
        {/* Back Link */}
        <div style={{ marginBottom: "1.25rem" }}>
          <button
            onClick={() => setActiveTab("cart")}
            style={{
              background: "none",
              border: "none",
              color: "#64748B",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.35rem"
            }}
          >
            <ArrowLeft size={16} /> Back to Shopping Cart
          </button>
        </div>

        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#111827", marginBottom: "1.75rem" }}>
          Checkout & Order Placement
        </h1>

        <div className="responsive-checkout-grid">
          
          {/* 📝 Left Column: Streamlined Form Details (Delivery/Pickup & Payment Method boxes removed per client) */}
          <div>
            {/* Contact & Location Details */}
            <form onSubmit={handleSubmitOrder} style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "16px", padding: "1.75rem", marginBottom: "1.5rem", boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0F172A", margin: 0 }}>
                  Contact & Order Details
                </h2>
                {!isCustomerLoggedIn && (
                  <span style={{ fontSize: "0.76rem", fontWeight: 800, color: "#DC2626", background: "#FEF2F2", border: "1px solid #FECACA", padding: "0.25rem 0.65rem", borderRadius: "999px" }}>
                    🔒 Mandatory Registration Required
                  </span>
                )}
              </div>

              {/* Mandatory Registration Banner for Guest Shoppers */}
              {!isCustomerLoggedIn ? (
                <div style={{
                  background: "#FFFBEB",
                  border: "1.5px solid #FCD34D",
                  borderRadius: "12px",
                  padding: "1rem 1.25rem",
                  marginBottom: "1.25rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flexWrap: "wrap"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "#FEF3C7", display: "flex", alignItems: "center", justifyContent: "center", color: "#D97706", flexShrink: 0 }}>
                      <Lock size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: "0.88rem", fontWeight: 800, color: "#92400E" }}>
                        Sign In or Register to Checkout
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#B45309" }}>
                        Account registration is required before your WhatsApp order can be confirmed.
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAuthModal && openAuthModal("customer")}
                    style={{
                      background: "#0F172A",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: "999px",
                      padding: "0.55rem 1.15rem",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem"
                    }}
                  >
                    <User size={14} />
                    <span>Sign In / Register</span>
                  </button>
                </div>
              ) : (
                <div style={{
                  background: "#F0FDF4",
                  border: "1.5px solid #BBF7D0",
                  borderRadius: "12px",
                  padding: "0.65rem 1rem",
                  marginBottom: "1.25rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem"
                }}>
                  <CheckCircle2 size={17} color="#16A34A" />
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#166534" }}>
                    Logged In As: <strong>{customerDisplayName}</strong> ({customerPhoneSession || customerProfile?.phone || "Registered Shopper"})
                  </span>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
                
                {/* Full Name */}
                <div>
                  <label style={{ display: "block", fontSize: "0.84rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: "1.5px solid #E2E8F0",
                      fontSize: "0.92rem",
                      color: "#0F172A"
                    }}
                  />
                </div>

                {/* WhatsApp Phone (Grand Cayman Native +1 345) */}
                <div>
                  <label style={{ display: "block", fontSize: "0.84rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    WhatsApp Phone Number *
                  </label>
                  <div style={{
                    display: "flex",
                    alignItems: "stretch",
                    borderRadius: "10px",
                    border: "1.5px solid #E2E8F0",
                    overflow: "hidden",
                    background: "#FFFFFF"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      padding: "0.8rem 1rem",
                      background: "#F8FAFC",
                      borderRight: "1.5px solid #E2E8F0",
                      fontWeight: 700,
                      fontSize: "0.88rem",
                      color: "#0F172A",
                      flexShrink: 0
                    }}>
                      <span style={{ fontSize: "1.1rem" }}>🇰🇾</span>
                      <span>+1 (345)</span>
                    </div>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={handlePhoneChange}
                      placeholder="949-2299"
                      style={{
                        flex: 1,
                        border: "none",
                        outline: "none",
                        padding: "0.8rem 1rem",
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        color: "#0F172A",
                        letterSpacing: "0.03em"
                      }}
                    />
                  </div>
                  <span style={{ fontSize: "0.75rem", color: "#64748B", marginTop: "0.35rem", display: "block" }}>
                    Enter your 7-digit Grand Cayman mobile or WhatsApp number.
                  </span>
                </div>

                {/* Email Address */}
                <div>
                  <label style={{ display: "block", fontSize: "0.84rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="e.g. name@example.com"
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: "1.5px solid #E2E8F0",
                      fontSize: "0.92rem",
                      color: "#0F172A"
                    }}
                  />
                </div>

                {/* Island District Selector */}
                <div>
                  <label style={{ display: "block", fontSize: "0.84rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Grand Cayman District *
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: "1.5px solid #E2E8F0",
                      fontSize: "0.92rem",
                      background: "#FFFFFF",
                      color: "#0F172A",
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                  >
                    <option value="George Town">George Town (Capital & Port)</option>
                    <option value="Seven Mile Beach">Seven Mile Beach (Resort Corridor)</option>
                    <option value="West Bay">West Bay</option>
                    <option value="Bodden Town">Bodden Town</option>
                    <option value="North Side">North Side & Cayman Kai</option>
                    <option value="East End">East End</option>
                  </select>
                </div>

                {/* Optional Address / Location Note */}
                <div>
                  <label style={{ display: "block", fontSize: "0.84rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Location / Address Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="e.g. Westin Resort, Room 412, or preferred coordination note"
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: "1.5px solid #E2E8F0",
                      fontSize: "0.92rem",
                      resize: "vertical",
                      color: "#0F172A"
                    }}
                  />
                </div>

                {/* Order Notes */}
                <div>
                  <label style={{ display: "block", fontSize: "0.84rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Order Notes / Questions for Seller
                  </label>
                  <input
                    type="text"
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="e.g. Preferred time or product questions"
                    style={{
                      width: "100%",
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: "1.5px solid #E2E8F0",
                      fontSize: "0.92rem",
                      color: "#0F172A"
                    }}
                  />
                </div>

              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                style={{
                  width: "100%",
                  background: "#25D366",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "12px",
                  padding: "1rem 1.5rem",
                  fontSize: "1rem",
                  fontWeight: 800,
                  letterSpacing: "0.02em",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.6rem",
                  marginTop: "1.75rem",
                  boxShadow: "0 6px 20px rgba(37, 211, 102, 0.35)",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#20BD5A";
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#25D366";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <MessageSquare size={19} />
                <span>{isCustomerLoggedIn ? "COMPLETE ORDER VIA WHATSAPP" : "SIGN IN & COMPLETE ORDER VIA WHATSAPP"}</span>
                <ArrowRight size={17} />
              </button>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.45rem", marginTop: "0.85rem", fontSize: "0.76rem", color: "#64748B", textAlign: "center" }}>
                <ShieldCheck size={14} color="#16A34A" />
                <span>No online card payment required • Order is confirmed directly on WhatsApp</span>
              </div>

            </form>

          </div>

          {/* 🧾 Right Column: Order Summary (Sticky matching EE345) */}
          <div style={{ position: "sticky", top: "100px" }}>
            <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "16px", padding: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#111827", marginBottom: "1rem" }}>
                Order Summary ({cart.reduce((s, i) => s + i.qty, 0)})
              </h2>

              {/* Items List */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", maxHeight: "300px", overflowY: "auto", marginBottom: "1.25rem" }}>
                {cart.map((item, idx) => (
                  <div key={idx} style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "8px", background: "#F8FAFC", border: "1px solid #E5E7EB", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0, padding: "2px" }}>
                      <img
                        src={item.product.images?.[0] || item.product.image || item.product.image_url}
                        alt={item.product.title}
                        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {item.product.title}
                      </div>
                      {item.product.vendor_name && (
                        <div style={{ fontSize: "0.73rem", color: "#00A896", fontWeight: 700 }}>
                          Sold by: {item.product.vendor_name}
                        </div>
                      )}
                      <div style={{ fontSize: "0.75rem", color: "#64748B" }}>
                        Qty: {item.qty} × CI${item.product.price.toFixed(2)}
                      </div>
                    </div>
                    <div style={{ fontSize: "0.88rem", fontWeight: 800, color: "#111827" }}>
                      CI${(item.product.price * item.qty).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo / Coupon Code Input */}
              <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "0.85rem", marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 800, color: "#334155", marginBottom: "0.45rem" }}>
                  Have a Promo / Coupon Code?
                </label>
                {appliedCoupon ? (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#ECFDF5", border: "1px solid #A7F3D0", padding: "0.5rem 0.75rem", borderRadius: "8px" }}>
                    <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "#065F46" }}>
                      ✓ {appliedCoupon.coupon.code} (-CI${appliedCoupon.discountAmount.toFixed(2)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setPromoInput("");
                      }}
                      style={{ background: "none", border: "none", color: "#DC2626", fontSize: "0.76rem", fontWeight: 700, cursor: "pointer" }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: "0.45rem" }}>
                    <input
                      type="text"
                      placeholder="e.g. CAYMAN10"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      style={{
                        flex: 1,
                        padding: "0.5rem 0.75rem",
                        borderRadius: "8px",
                        border: "1px solid #CBD5E1",
                        fontSize: "0.84rem",
                        fontWeight: 700,
                        textTransform: "uppercase"
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      style={{
                        background: "#0F172A",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "8px",
                        padding: "0.5rem 0.9rem",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      Apply
                    </button>
                  </div>
                )}
                {promoError && (
                  <div style={{ fontSize: "0.75rem", color: "#DC2626", fontWeight: 600, marginTop: "0.35rem" }}>
                    {promoError}
                  </div>
                )}
              </div>

              {/* Totals */}
              <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: "0.85rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.88rem", color: "#4B5563" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Subtotal</span>
                  <span style={{ fontWeight: 700, color: "#111827" }}>CI${grandTotalKYD.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between", color: "#16A34A", fontWeight: 700 }}>
                    <span>Promo Discount ({appliedCoupon?.coupon?.code})</span>
                    <span>-CI${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Cayman Sales Tax</span>
                  <span style={{ color: "#00A896", fontWeight: 700 }}>0% (Tax-Free)</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.15rem", fontWeight: 900, color: "#111827", paddingTop: "0.75rem", borderTop: "1px solid #E5E7EB" }}>
                  <span>Total Due</span>
                  <span>CI${finalTotalDue.toFixed(2)}</span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
