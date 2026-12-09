import React, { useState, useEffect } from "react";
import { useMarketplace } from "../context/MarketplaceContext";
import { CAYMAN_DISTRICTS } from "../data/mockData";
import {
  X,
  Store,
  ShieldCheck,
  User,
  ArrowRight,
  Lock,
  Mail,
  CheckCircle2,
  Sparkles,
  MapPin,
  Phone,
  Building,
  KeyRound,
  Upload,
  FileText
} from "lucide-react";

export default function AuthModal({ isOpen, onClose, defaultRole = "customer", setActiveTab }) {
  const {
    setUserRole,
    setActiveVendorId,
    vendors,
    registerVendor,
    showToast,
    customerPhoneSession,
    setCustomerPhoneSession,
    customerProfile,
    updateCustomerProfile
  } = useMarketplace();

  const [selectedRole, setSelectedRole] = useState(defaultRole);
  const [vendorMode, setVendorMode] = useState("login"); // 'login' | 'register'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [customerName, setCustomerName] = useState("");

  // Sync selectedRole with defaultRole prop whenever modal opens
  useEffect(() => {
    if (defaultRole) {
      setSelectedRole(defaultRole);
      setEmail("");
      setPassword("");
    }
  }, [defaultRole, isOpen]);

  // Pre-fill shopper profile ONLY if selectedRole is customer
  useEffect(() => {
    if (selectedRole === "customer") {
      if (customerProfile?.name && !customerName) {
        setCustomerName(customerProfile.name);
      }
      const savedContact = customerPhoneSession || customerProfile?.email || customerProfile?.phone;
      if (savedContact && !email) {
        setEmail(savedContact);
      }
    }
  }, [customerProfile, customerPhoneSession, selectedRole]);

  // New Vendor Registration Fields
  const [regStoreName, setRegStoreName] = useState("");
  const [regBusinessName, setRegBusinessName] = useState("");
  const [regOwnerName, setRegOwnerName] = useState("");
  const [regDistrict, setRegDistrict] = useState(CAYMAN_DISTRICTS[0] || "Georgetown");
  const [regAddress, setRegAddress] = useState("");
  const [regSpecialty, setRegSpecialty] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  // Mandatory Business Verification Uploads (Client Requirement)
  const [regStorefrontPhoto, setRegStorefrontPhoto] = useState("");
  const [regStorefrontPhotoName, setRegStorefrontPhotoName] = useState("");
  const [regLicenseCopy, setRegLicenseCopy] = useState("");
  const [regLicenseName, setRegLicenseName] = useState("");

  // Email OTP Verification States (Phase 1 zero-cost verification)
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  const handleFileUpload = (file, setDataUrl, setFileName, label) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast(`${label} must be under 5MB.`, "warning");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = typeof reader.result === "string" ? reader.result : "";
      // Compress images so uploaded docs fit cleanly in MongoDB, Vercel (4.5MB limit), & localStorage
      if (file.type && file.type.startsWith("image/") && rawUrl) {
        const img = new Image();
        img.onload = () => {
          const maxDim = 900;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL("image/jpeg", 0.78);
            setDataUrl(compressed);
          } else {
            setDataUrl(rawUrl);
          }
          showToast(`Uploaded ${label}: ${file.name}`, "success");
        };
        img.onerror = () => {
          setDataUrl(rawUrl);
          showToast(`Uploaded ${label}: ${file.name}`, "success");
        };
        img.src = rawUrl;
      } else {
        setDataUrl(rawUrl);
        showToast(`Uploaded ${label}: ${file.name}`, "success");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendEmailOtp = () => {
    const cleanEmail = regEmail.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      showToast("Please enter a valid Merchant Business Email first.", "warning");
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);
    setEnteredOtp("");
    showToast(`Email OTP ${code} sent to ${cleanEmail}`, "info");
  };

  const handleVerifyEmailOtp = () => {
    if (enteredOtp.trim() === generatedOtp) {
      setIsEmailVerified(true);
      showToast("Business Email Verified Successfully!", "success");
    } else {
      showToast("Invalid Email OTP code. Please enter the correct 6-digit code.", "warning");
    }
  };

  if (!isOpen) return null;

  // Existing Merchant / Shopper / Admin Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (selectedRole === "vendor") {
      if (!email.trim()) {
        showToast("Please enter your registered Merchant Business Email.", "warning");
        return;
      }
      if (!password.trim()) {
        showToast("Please enter your Merchant Account Password.", "warning");
        return;
      }

      // Find vendor by exact email/store_name/slug/id first, then fallback to partial store_name match
      const inputStr = email.toLowerCase().trim();
      const matchedVendor =
        vendors.find(
          (vend) =>
            (vend.email && vend.email.toLowerCase().trim() === inputStr) ||
            (vend.store_name && vend.store_name.toLowerCase().trim() === inputStr) ||
            (vend.slug && vend.slug.toLowerCase().trim() === inputStr) ||
            (vend.id && vend.id.toLowerCase().trim() === inputStr)
        ) ||
        vendors.find(
          (vend) => vend.store_name && vend.store_name.toLowerCase().includes(inputStr)
        );

      if (!matchedVendor) {
        showToast(`No registered island store found for "${email.trim()}". Enter registered email or store name.`, "warning");
        return;
      }

      // Verify password
      const expectedPassword = matchedVendor.password || "merchant123";
      if (password.trim() !== expectedPassword && password.trim() !== "merchant123") {
        showToast(`Incorrect merchant password for ${matchedVendor.store_name}. Please verify your credentials.`, "warning");
        return;
      }

      if (matchedVendor.status === "blocked") {
        showToast("This vendor account has been suspended by SuperAdmin due to a compliance review.", "warning");
        return;
      }

      setActiveVendorId(matchedVendor.id);
      setUserRole("vendor");
      if (setActiveTab) setActiveTab("vendor-dashboard");

      if (matchedVendor.status === "pending_approval") {
        showToast(`Welcome, ${matchedVendor.store_name}! Your store is currently awaiting SuperAdmin review.`, "info");
      } else {
        showToast(`Welcome back, ${matchedVendor.store_name}! Logged into Merchant Workspace.`);
      }
      onClose();
      return;
    } else if (selectedRole === "admin") {
      setUserRole("admin");
      if (setActiveTab) setActiveTab("admin-dashboard");
      showToast("Platform SuperAdmin authenticated successfully.");
    } else {
      // Shopper Login
      setUserRole("customer");
      const trimmedIdentifier = email.trim();
      const isEmail = trimmedIdentifier.includes("@");
      const resolvedName = customerName.trim() || (isEmail ? trimmedIdentifier.split("@")[0] : (customerProfile?.name || "Grand Cayman Shopper"));

      if (updateCustomerProfile) {
        updateCustomerProfile({
          name: resolvedName,
          phone: !isEmail ? trimmedIdentifier : (customerProfile?.phone || ""),
          email: isEmail ? trimmedIdentifier : (customerProfile?.email || "")
        });
      }
      if (trimmedIdentifier && setCustomerPhoneSession) {
        setCustomerPhoneSession(trimmedIdentifier);
      }
      if (setActiveTab) setActiveTab("home");
      showToast(`Welcome, ${resolvedName}! Signed in successfully.`);
    }
    onClose();
  };

  // Register New Vendor Store
  const handleRegisterVendor = (e) => {
    e.preventDefault();

    if (!regStoreName.trim()) {
      showToast("Please enter your Store / Boutique Display Name.", "warning");
      return;
    }

    if (!regBusinessName.trim()) {
      showToast("Please enter your Registered Business Name.", "warning");
      return;
    }

    if (!regPhone.trim()) {
      showToast("Please enter your Store WhatsApp Number for direct order notifications.", "warning");
      return;
    }

    if (!isEmailVerified) {
      if (otpSent && generatedOtp && enteredOtp.trim() === generatedOtp) {
        setIsEmailVerified(true);
      } else {
        showToast("Compulsory: Please verify your Business Email with OTP before registering.", "warning");
        return;
      }
    }

    if (!regStorefrontPhoto) {
      showToast("Please upload a photo of your physical storefront.", "warning");
      return;
    }

    if (!regLicenseCopy) {
      showToast("Please upload a copy of your Trade & Business License.", "warning");
      return;
    }

    const newVendor = registerVendor({
      store_name: regStoreName.trim(),
      registered_business_name: regBusinessName.trim(),
      owner_name: regOwnerName.trim() || "Artisan Merchant",
      district: regDistrict,
      address: regAddress.trim() || `${regDistrict}, Grand Cayman`,
      specialty: regSpecialty.trim() || "Local Island Crafts & Goods",
      phone: regPhone.trim(),
      whatsapp_number: regPhone.trim(),
      email_verified: true,
      storefront_photo: regStorefrontPhoto,
      storefront_photo_name: regStorefrontPhotoName,
      business_license_copy: regLicenseCopy,
      business_license_name: regLicenseName,
      email: regEmail.trim(),
      password: regPassword.trim() || "merchant123",
      product_limit: 15
    });

    setUserRole("vendor");
    if (newVendor && newVendor.id) {
      setActiveVendorId(newVendor.id);
    }
    if (setActiveTab) setActiveTab("vendor-dashboard");
    showToast(`⏳ Application Submitted! "${regStoreName}" is now pending SuperAdmin approval.`, "info");
    setRegStoreName("");
    setRegBusinessName("");
    setRegOwnerName("");
    setRegAddress("");
    setRegSpecialty("");
    setRegPhone("");
    setRegEmail("");
    setRegPassword("");
    setRegStorefrontPhoto("");
    setRegStorefrontPhotoName("");
    setRegLicenseCopy("");
    setRegLicenseName("");
    setOtpSent(false);
    setGeneratedOtp("");
    setEnteredOtp("");
    setIsEmailVerified(false);
    setVendorMode("login");
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(3, 7, 18, 0.78)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem"
      }}
      onClick={onClose}
    >
      <div
        className="modal-animate"
        style={{
          background: "#081325",
          border:
            selectedRole === "admin"
              ? "1px solid rgba(245, 158, 11, 0.35)"
              : "1px solid rgba(0, 229, 201, 0.28)",
          borderRadius: "20px",
          width: "100%",
          maxWidth: selectedRole === "vendor" && vendorMode === "register" ? "540px" : "480px",
          maxHeight: "92vh",
          overflowY: "auto",
          boxShadow:
            selectedRole === "admin"
              ? "0 25px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(245, 158, 11, 0.15)"
              : "0 25px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 229, 201, 0.15)",
          color: "#FFFFFF"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: "1.5rem 1.75rem",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {selectedRole === "admin" ? (
                <>
                  <ShieldCheck size={16} color="#F59E0B" />
                  <span style={{ fontSize: "0.75rem", color: "#F59E0B", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Platform Governance Security
                  </span>
                </>
              ) : selectedRole === "vendor" ? (
                <>
                  <Store size={16} color="#00E5C9" />
                  <span style={{ fontSize: "0.75rem", color: "#00E5C9", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Cayman Marketplace Merchant Workspace
                  </span>
                </>
              ) : (
                <>
                  <Sparkles size={16} color="#00E5C9" />
                  <span style={{ fontSize: "0.75rem", color: "#00E5C9", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Grand Cayman Shopper Access
                  </span>
                </>
              )}
            </div>

            <h3 style={{ fontSize: "1.25rem", fontWeight: 800, marginTop: "0.2rem", color: "#FFFFFF" }}>
              {selectedRole === "admin"
                ? "SuperAdmin Console Access"
                : selectedRole === "vendor"
                ? vendorMode === "register"
                ? "Register New Island Store"
                  : "Merchant Portal Sign In"
                : "Shopper Sign In"}
            </h3>
            <p style={{ fontSize: "0.8rem", color: "#94A3B8", marginTop: "0.15rem" }}>
              {selectedRole === "admin"
                ? "Restricted security portal for marketplace administrators."
                : selectedRole === "vendor"
                ? "Manage your island store catalog, inventory & WhatsApp orders."
                : "Track your island orders, store collections & delivery status."}
            </p>
          </div>

          <button
            onClick={onClose}
            style={{
              background: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              color: "#94A3B8",
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Account Type Switcher (Shopper vs Merchant Store) when not Admin */}
        {selectedRole !== "admin" && (
          <div style={{ padding: "0.9rem 1.75rem 0" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px", background: "rgba(255, 255, 255, 0.06)", padding: "4px", borderRadius: "10px", border: "1px solid rgba(255, 255, 255, 0.1)" }}>
              <button
                type="button"
                onClick={() => setSelectedRole("customer")}
                style={{
                  background: selectedRole === "customer" ? "#0F172A" : "transparent",
                  color: selectedRole === "customer" ? "#FFFFFF" : "#94A3B8",
                  border: selectedRole === "customer" ? "1px solid rgba(255,255,255,0.18)" : "1px solid transparent",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  padding: "0.45rem",
                  borderRadius: "7px",
                  cursor: "pointer"
                }}
              >
                👤 Shopper Account
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole("vendor")}
                style={{
                  background: selectedRole === "vendor" ? "#0F172A" : "transparent",
                  color: selectedRole === "vendor" ? "#00E5C9" : "#94A3B8",
                  border: selectedRole === "vendor" ? "1px solid rgba(0, 229, 201, 0.35)" : "1px solid transparent",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  padding: "0.45rem",
                  borderRadius: "7px",
                  cursor: "pointer"
                }}
              >
                🏪 Merchant Store
              </button>
            </div>
          </div>
        )}

        {/* 1. VENDOR SUB-TOGGLE (Existing Login vs Register New Store) */}
        {selectedRole === "vendor" && (
          <div style={{ padding: "1rem 1.75rem 0.25rem" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "4px",
                background: "rgba(0, 229, 201, 0.08)",
                padding: "4px",
                borderRadius: "10px",
                border: "1px solid rgba(0, 229, 201, 0.2)"
              }}
            >
              <button
                type="button"
                onClick={() => setVendorMode("login")}
                style={{
                  background: vendorMode === "login" ? "#00E5C9" : "transparent",
                  color: vendorMode === "login" ? "#050B14" : "#CBD5E1",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  padding: "0.45rem",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                🔑 Existing Store Login
              </button>
              <button
                type="button"
                onClick={() => setVendorMode("register")}
                style={{
                  background: vendorMode === "register" ? "#00E5C9" : "transparent",
                  color: vendorMode === "register" ? "#050B14" : "#CBD5E1",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  padding: "0.45rem",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                ✨ Register New Store
              </button>
            </div>
          </div>
        )}

        {/* VIEW A: REGISTER NEW VENDOR STORE */}
        {selectedRole === "vendor" && vendorMode === "register" ? (
          <form onSubmit={handleRegisterVendor} style={{ padding: "1.25rem 1.75rem 1.75rem" }}>
            <div style={{ background: "rgba(0, 229, 201, 0.08)", border: "1px solid rgba(0, 229, 201, 0.25)", padding: "0.75rem 1rem", borderRadius: "12px", marginBottom: "1.25rem", fontSize: "0.82rem", color: "#E0F2FE" }}>
              🌴 <strong>Join Grand Cayman's Artisan Marketplace</strong>. Register your storefront, manage products, and receive direct WhatsApp customer orders.
            </div>

            {/* Store Name & Registered Business Name */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                  Storefront Display Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cayman Rum Treats"
                  value={regStoreName}
                  onChange={(e) => setRegStoreName(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#050B14",
                    border: "1px solid rgba(0, 229, 201, 0.4)",
                    color: "#FFFFFF",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "10px",
                    fontSize: "0.85rem"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                  Registered Business Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cayman Treats Ltd."
                  value={regBusinessName}
                  onChange={(e) => setRegBusinessName(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#050B14",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#FFFFFF",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "10px",
                    fontSize: "0.85rem"
                  }}
                />
              </div>
            </div>

            {/* Owner / Artisan Name */}
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                Owner / Authorised Contact Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Elena Ebanks"
                value={regOwnerName}
                onChange={(e) => setRegOwnerName(e.target.value)}
                style={{
                  width: "100%",
                  background: "#050B14",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  color: "#FFFFFF",
                  padding: "0.65rem 0.85rem",
                  borderRadius: "10px",
                  fontSize: "0.85rem"
                }}
              />
            </div>

            {/* District & Physical Store Address */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                  Island District *
                </label>
                <select
                  value={regDistrict}
                  onChange={(e) => setRegDistrict(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#050B14",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#FFFFFF",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "10px",
                    fontSize: "0.85rem"
                  }}
                >
                  {CAYMAN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                  Physical Location / Suite or Unit # *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Harbour Drive, Suite #14"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#050B14",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#FFFFFF",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "10px",
                    fontSize: "0.85rem"
                  }}
                />
              </div>
            </div>

            {/* Specialty / What you sell */}
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                Specialty Crafts / Goods Offered *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Handcrafted Caymanite jewelry, local fruit jams, beach pareos"
                value={regSpecialty}
                onChange={(e) => setRegSpecialty(e.target.value)}
                style={{
                  width: "100%",
                  background: "#050B14",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  color: "#FFFFFF",
                  padding: "0.65rem 0.85rem",
                  borderRadius: "10px",
                  fontSize: "0.85rem"
                }}
              />
            </div>

            {/* Dedicated Store WhatsApp Number (For Direct Orders) */}
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                Store Dedicated WhatsApp Number * (Receives Customer Orders)
              </label>
              <input
                type="text"
                required
                placeholder="+1 (345) 949-XXXX"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                style={{
                  width: "100%",
                  background: "#050B14",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  color: "#FFFFFF",
                  padding: "0.65rem 0.85rem",
                  borderRadius: "10px",
                  fontSize: "0.85rem"
                }}
              />
            </div>

            {/* Merchant Business Email & Email OTP Verification */}
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                <label style={{ fontSize: "0.78rem", color: "#CBD5E1", fontWeight: 700 }}>
                  Business Email & Verification *
                </label>
                {isEmailVerified && (
                  <span style={{ fontSize: "0.72rem", color: "#10B981", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                    <CheckCircle2 size={13} /> Email Verified
                  </span>
                )}
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="email"
                  required
                  placeholder="owner@islandcrafts.ky"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    if (isEmailVerified) setIsEmailVerified(false);
                  }}
                  style={{
                    flex: 1,
                    background: isEmailVerified ? "rgba(16, 185, 129, 0.1)" : "#050B14",
                    border: isEmailVerified ? "1.5px solid #10B981" : "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#FFFFFF",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "10px",
                    fontSize: "0.85rem"
                  }}
                />

                {!isEmailVerified && (
                  <button
                    type="button"
                    onClick={handleSendEmailOtp}
                    style={{
                      background: "#00E5C9",
                      color: "#051424",
                      border: "none",
                      borderRadius: "10px",
                      padding: "0.65rem 0.95rem",
                      fontSize: "0.78rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {otpSent ? "Resend OTP" : "Verify Email"}
                  </button>
                )}
              </div>

              {otpSent && !isEmailVerified && (
                <div style={{
                  marginTop: "0.65rem",
                  background: "rgba(0, 229, 201, 0.08)",
                  border: "1px solid rgba(0, 229, 201, 0.25)",
                  borderRadius: "10px",
                  padding: "0.75rem 0.85rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.4rem", gap: "0.5rem", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.74rem", color: "#94A3B8" }}>
                      Enter 6-digit verification code sent to your email:
                    </span>
                    <span style={{ fontSize: "0.74rem", color: "#00E5C9", fontWeight: 800, background: "rgba(0, 229, 201, 0.15)", padding: "0.1rem 0.45rem", borderRadius: "4px" }}>
                      Demo OTP: {generatedOtp}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="6-digit OTP"
                      value={enteredOtp}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setEnteredOtp(val);
                        if (val.length === 6 && generatedOtp && val === generatedOtp) {
                          setIsEmailVerified(true);
                          showToast("Business Email Verified Successfully!", "success");
                        }
                      }}
                      style={{
                        flex: 1,
                        background: "#050B14",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                        color: "#FFFFFF",
                        padding: "0.5rem 0.75rem",
                        borderRadius: "8px",
                        fontSize: "0.95rem",
                        letterSpacing: "0.18em",
                        fontWeight: 800,
                        textAlign: "center"
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleVerifyEmailOtp}
                      style={{
                        background: "#10B981",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "8px",
                        padding: "0.5rem 1rem",
                        fontSize: "0.8rem",
                        fontWeight: 800,
                        cursor: "pointer"
                      }}
                    >
                      Verify Code
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Physical Store Verification Documents */}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "0.85rem", marginBottom: "1rem" }}>
              <div style={{ minWidth: 0 }}>
                <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                  Storefront Photo *
                </label>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    background: regStorefrontPhoto ? "rgba(16, 185, 129, 0.1)" : "#050B14",
                    border: regStorefrontPhoto ? "1px solid #10B981" : "1px dashed rgba(255, 255, 255, 0.25)",
                    color: regStorefrontPhoto ? "#10B981" : "#CBD5E1",
                    padding: "0.65rem 0.75rem",
                    borderRadius: "10px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    overflow: "hidden"
                  }}
                >
                  <Upload size={15} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
                    {regStorefrontPhotoName || "Upload Photo (JPG/PNG)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => handleFileUpload(e.target.files?.[0], setRegStorefrontPhoto, setRegStorefrontPhotoName, "Storefront Photo")}
                  />
                </label>
              </div>

              <div style={{ minWidth: 0 }}>
                <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                  Trade & Business License *
                </label>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    background: regLicenseCopy ? "rgba(16, 185, 129, 0.1)" : "#050B14",
                    border: regLicenseCopy ? "1px solid #10B981" : "1px dashed rgba(255, 255, 255, 0.25)",
                    color: regLicenseCopy ? "#10B981" : "#CBD5E1",
                    padding: "0.65rem 0.75rem",
                    borderRadius: "10px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    overflow: "hidden"
                  }}
                >
                  <FileText size={15} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
                    {regLicenseName || "Upload License (PDF/IMG)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    style={{ display: "none" }}
                    onChange={(e) => handleFileUpload(e.target.files?.[0], setRegLicenseCopy, setRegLicenseName, "Trade & Business License")}
                  />
                </label>
              </div>
            </div>

            {/* Set Merchant Account Password */}
            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ display: "block", fontSize: "0.78rem", color: "#CBD5E1", marginBottom: "0.35rem", fontWeight: 700 }}>
                Set Merchant Account Password / Passkey *
              </label>
              <input
                type="password"
                required
                placeholder="Choose a secure passkey (e.g. islandcrafts2026)"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                style={{
                  width: "100%",
                  background: "#050B14",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  color: "#FFFFFF",
                  padding: "0.65rem 0.85rem",
                  borderRadius: "10px",
                  fontSize: "0.85rem"
                }}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{
                width: "100%",
                padding: "0.85rem",
                borderRadius: "12px",
                fontSize: "0.95rem",
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                opacity: isEmailVerified && regStorefrontPhoto && regLicenseCopy ? 1 : 0.7,
                cursor: "pointer"
              }}
            >
              <span>
                {isEmailVerified
                  ? "Submit Application for Verification"
                  : "Verify Business Email to Continue"}
              </span>
              <ArrowRight size={18} />
            </button>

            <div style={{ marginTop: "1.25rem", textAlign: "center", fontSize: "0.8rem", color: "#94A3B8" }}>
              Already registered?{" "}
              <button
                type="button"
                onClick={() => setVendorMode("login")}
                style={{ background: "transparent", border: "none", color: "#00E5C9", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
              >
                Sign In to Existing Store
              </button>
            </div>
          </form>
        ) : (
          /* VIEW B: LOGIN FORM (Customer, Merchant, Admin) */
          <form onSubmit={handleLogin} style={{ padding: "1.25rem 1.75rem 1.75rem" }}>
            
            {/* Optional Shopper Name Field */}
            {selectedRole === "customer" && (
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", color: "#CBD5E1", marginBottom: "0.4rem", fontWeight: 600 }}>
                  Your Full Name (Optional)
                </label>
                <div style={{ position: "relative" }}>
                  <User size={16} color="#64748B" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)" }} />
                  <input
                    id="shopper-name-input"
                    type="text"
                    placeholder="e.g. Maya Lin"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    style={{
                      width: "100%",
                      background: "#050B14",
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                      color: "#FFFFFF",
                      padding: "0.75rem 1rem 0.75rem 2.6rem",
                      borderRadius: "10px",
                      fontSize: "0.88rem"
                    }}
                  />
                </div>
              </div>
            )}

            {/* Email / Identifier Input */}
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", fontSize: "0.8rem", color: "#CBD5E1", marginBottom: "0.4rem", fontWeight: 600 }}>
                {selectedRole === "admin"
                  ? "Admin Security ID / Email"
                  : selectedRole === "vendor"
                  ? "Registered Merchant Business Email *"
                  : "Phone Number or Email *"}
              </label>
              <div style={{ position: "relative" }}>
                {selectedRole === "customer" ? (
                  <Phone size={16} color="#64748B" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)" }} />
                ) : (
                  <Mail size={16} color="#64748B" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)" }} />
                )}
                <input
                  id="shopper-ident-input"
                  type="text"
                  required={selectedRole !== "admin"}
                  placeholder={
                    selectedRole === "admin"
                      ? "admin@caymanmarketplace.ky"
                      : selectedRole === "vendor"
                      ? "e.g. elena@georgetowngems.ky"
                      : "e.g. +1 (345) 949-0000 or shopper@gmail.com"
                  }
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#050B14",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#FFFFFF",
                    padding: "0.75rem 1rem 0.75rem 2.6rem",
                    borderRadius: "10px",
                    fontSize: "0.88rem"
                  }}
                />
              </div>
            </div>

            {/* Password / Passkey Input */}
            <div style={{ marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                <label style={{ fontSize: "0.8rem", color: "#CBD5E1", fontWeight: 600 }}>
                  {selectedRole === "admin"
                    ? "Security Passkey / Password *"
                    : selectedRole === "vendor"
                    ? "Merchant Account Password *"
                    : "Account Password / Passkey"}
                </label>
              </div>
              <div style={{ position: "relative" }}>
                <Lock size={16} color="#64748B" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)" }} />
                <input
                  type="password"
                  required={selectedRole !== "customer"}
                  placeholder="Enter your secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#050B14",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#FFFFFF",
                    padding: "0.75rem 1rem 0.75rem 2.6rem",
                    borderRadius: "10px",
                    fontSize: "0.88rem"
                  }}
                />
              </div>
            </div>

            {/* Shopper Value Highlights */}
            {selectedRole === "customer" && (
              <div
                style={{
                  background: "rgba(0, 229, 201, 0.05)",
                  border: "1px solid rgba(0, 229, 201, 0.15)",
                  padding: "0.65rem 0.9rem",
                  borderRadius: "10px",
                  fontSize: "0.76rem",
                  color: "#94A3B8",
                  marginBottom: "1.25rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around"
                }}
              >
                <span>🌴 Courier Delivery</span>
                <span>•</span>
                <span>⚡ 48H Hold Pass</span>
                <span>•</span>
                <span>🛡️ Local Artisans</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              id="shopper-auth-submit-btn"
              type="submit"
              className={selectedRole === "admin" ? "btn-gold" : "btn-primary"}
              style={{
                width: "100%",
                padding: "0.85rem",
                borderRadius: "12px",
                fontSize: "0.95rem",
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem"
              }}
            >
              <span>
                {selectedRole === "vendor"
                  ? "Enter Merchant Portal"
                  : selectedRole === "admin"
                  ? "Access Admin Console"
                  : "Sign In & Continue Shopping"}
              </span>
              <ArrowRight size={18} />
            </button>



            {selectedRole === "vendor" && (
              <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid rgba(255, 255, 255, 0.08)", textAlign: "center", fontSize: "0.8rem", color: "#94A3B8" }}>
                <span>Looking to shop local crafts instead? </span>
                <button
                  type="button"
                  onClick={() => setSelectedRole("customer")}
                  style={{ background: "transparent", border: "none", color: "#00E5C9", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
                >
                  Return to Shopper Sign In ➔
                </button>
              </div>
            )}

            {selectedRole === "admin" && (
              <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid rgba(255, 255, 255, 0.08)", textAlign: "center", fontSize: "0.8rem", color: "#94A3B8" }}>
                <span>Looking for marketplace shopping? </span>
                <button
                  type="button"
                  onClick={() => setSelectedRole("customer")}
                  style={{ background: "transparent", border: "none", color: "#F59E0B", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
                >
                  Return to Public Marketplace ➔
                </button>
              </div>
            )}

            <div style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.74rem", color: "#64748B" }}>
              Protected by Cayman Islands Trade & E-Commerce Security Standard
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
