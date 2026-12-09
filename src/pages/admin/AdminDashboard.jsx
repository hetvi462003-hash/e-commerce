import React, { useState } from "react";
import { useMarketplace } from "../../context/MarketplaceContext";
import {
  ShieldCheck,
  Store,
  Package,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  ExternalLink,
  DollarSign,
  Activity,
  Layers,
  Sparkles,
  MapPin,
  FileSpreadsheet,
  Compass,
  Star,
  Tag,
  Plus,
  Trash2,
  Power,
  AlertTriangle,
  Image as ImageIcon,
  Upload
} from "lucide-react";

export default function AdminDashboard({ setActiveTab }) {
  const {
    vendors,
    products = [],
    orders,
    reviews = [],
    formatPrice,
    showToast,
    showSpecialOffers,
    toggleSpecialOffers,
    toggleProductFeatured,
    toggleProductSpecialOffer,
    heroBanners = [],
    addHeroBanner,
    deleteHeroBanner,
    coupons = [],
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    complaints = []
  } = useMarketplace();

  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState("percent");
  const [newValue, setNewValue] = useState("");
  const [newMinOrder, setNewMinOrder] = useState("");
  const [newVendorId, setNewVendorId] = useState("all");
  const [featuredSearch, setFeaturedSearch] = useState("");
  const [newBannerUrl, setNewBannerUrl] = useState("");
  const [newBannerAlt, setNewBannerAlt] = useState("");

  const handleBannerFileUpload = (file) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast("Banner image must be under 4MB.", "warning");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        addHeroBanner({ src: reader.result, alt: newBannerAlt || file.name });
        setNewBannerAlt("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddBannerUrl = (e) => {
    e.preventDefault();
    if (!newBannerUrl.trim()) {
      showToast("Enter a valid banner image URL or upload an image.", "warning");
      return;
    }
    addHeroBanner({ src: newBannerUrl.trim(), alt: newBannerAlt || "Cayman Marketplace Banner" });
    setNewBannerUrl("");
    setNewBannerAlt("");
  };

  const featuredProductsCount = products.filter((p) => p.featured).length;
  const specialOffersCount = products.filter((p) => p.is_special_offer).length;
  const filteredFeaturedCandidates = products.filter((p) =>
    !featuredSearch.trim()
      ? true
      : p.title?.toLowerCase().includes(featuredSearch.toLowerCase()) ||
        p.vendor_name?.toLowerCase().includes(featuredSearch.toLowerCase()) ||
        p.category_name?.toLowerCase().includes(featuredSearch.toLowerCase())
  );

  const pendingComplaintsCount = complaints.filter((c) => c.status === "pending").length;

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    const cleanCode = newCode.trim().toUpperCase();
    const numVal = Number(newValue);
    if (!cleanCode || isNaN(numVal) || numVal <= 0) {
      showToast("Enter a valid coupon code and positive discount value.", "warning");
      return;
    }
    const targetVendor = vendors.find((v) => v.id === newVendorId);
    addCoupon({
      code: cleanCode,
      discount_type: newType,
      discount_value: numVal,
      min_order: Number(newMinOrder) || 0,
      vendor_id: newVendorId === "all" ? null : newVendorId,
      vendor_name: newVendorId === "all" ? "All Stores" : targetVendor?.store_name || "Store",
      description: newType === "percent" ? `${numVal}% Off Storewide` : `CI$${numVal} Off Order`
    });
    setNewCode("");
    setNewValue("");
    setNewMinOrder("");
    setNewVendorId("all");
  };

  // Metrics Calculations
  const completedOrders = orders.filter((o) => o.status === "Completed");
  const pendingOrders = orders.filter((o) => o.status === "Pending" || o.status === "Packing");
  
  const totalGMV = completedOrders.reduce((acc, o) => acc + o.total_amount, 0);
  const totalCommissionsEarned = completedOrders.reduce(
    (acc, o) => acc + (o.commission_amount || (o.total_amount * 0.1)),
    0
  );

  const pendingApprovalsCount = vendors.filter((v) => v.status === "pending_approval").length;
  const activeVendorsCount = vendors.filter((v) => v.status === "active").length;
  const verifiedVendorsCount = vendors.filter((v) => v.verified).length;

  // District distribution calculation
  const districtCounts = {};
  vendors.forEach((v) => {
    const dist = v.district || "Georgetown";
    districtCounts[dist] = (districtCounts[dist] || 0) + 1;
  });

  return (
    <div style={{ background: "#F8FAFC", minHeight: "100vh", color: "#0F172A", paddingBottom: "5rem" }}>
      
      {/* 1. EXECUTIVE HERO COMMAND BANNER */}
      <div
        style={{
          background: "linear-gradient(135deg, #0A1C36 0%, #172554 100%)",
          borderBottom: "1px solid rgba(245, 158, 11, 0.25)",
          padding: "3rem 1.5rem 2.5rem",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Ambient Glows */}
        <div style={{ position: "absolute", top: "-50px", right: "10%", width: "350px", height: "350px", background: "radial-gradient(circle, rgba(245, 158, 11, 0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "-50px", left: "5%", width: "300px", height: "300px", background: "radial-gradient(circle, rgba(0, 229, 201, 0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          
          {/* Top Trust & Authority Indicators */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(245, 158, 11, 0.15)", border: "1px solid rgba(245, 158, 11, 0.4)", padding: "0.35rem 0.85rem", borderRadius: "999px", color: "#FBBF24", fontSize: "0.8rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              <ShieldCheck size={16} /> Platform SuperAdmin Authority
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.78rem", color: "#94A3B8" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10B981", boxShadow: "0 0 8px #10B981" }} />
                MongoDB Atlas Synchronized
              </span>
              <span>•</span>
              <span style={{ color: "#E2E8F0" }}>Grand Cayman Standard (UTC-5)</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "1.5rem" }}>
            <div>
              <h1 style={{ fontFamily: "Playfair Display, serif", fontSize: "2.6rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.4rem", letterSpacing: "-0.01em" }}>
                Governance & Executive Command
              </h1>
              <p style={{ color: "#94A3B8", fontSize: "1.02rem", maxWidth: "680px", lineHeight: 1.5 }}>
                Master oversight for Grand Cayman multi-vendor stores, WhatsApp orders, merchant onboarding approvals, and monthly performance reports.
              </p>
            </div>

            {/* Quick Master Shortcuts */}
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {pendingApprovalsCount > 0 && (
                <button
                  onClick={() => setActiveTab("admin-vendors")}
                  style={{
                    background: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    padding: "0.65rem 1.25rem",
                    borderRadius: "12px",
                    border: "none",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    boxShadow: "0 4px 15px rgba(245, 158, 11, 0.4)",
                    fontSize: "0.86rem"
                  }}
                >
                  <AlertCircle size={16} />
                  <span>Review {pendingApprovalsCount} Pending Stores</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab("admin-reports")}
                style={{
                  background: "rgba(255, 255, 255, 0.08)",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  padding: "0.65rem 1.25rem",
                  borderRadius: "12px",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.86rem",
                  transition: "all 0.2s"
                }}
              >
                <FileSpreadsheet size={16} color="#FBBF24" />
                <span>Monthly Reports</span>
              </button>

              <button
                onClick={() => setActiveTab("admin-reviews")}
                style={{
                  background: "rgba(245, 158, 11, 0.15)",
                  color: "#FBBF24",
                  fontWeight: 700,
                  padding: "0.65rem 1.25rem",
                  borderRadius: "12px",
                  border: "1px solid rgba(245, 158, 11, 0.4)",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.86rem",
                  transition: "all 0.2s"
                }}
              >
                <Star size={16} fill="#FBBF24" />
                <span>Reviews & Ratings</span>
                {reviews.filter((r) => r.is_flagged).length > 0 && (
                  <span style={{ background: "#EF4444", color: "#FFFFFF", fontSize: "0.72rem", padding: "0.1rem 0.45rem", borderRadius: "999px", fontWeight: 800 }}>
                    {reviews.filter((r) => r.is_flagged).length} flagged
                  </span>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>

      <div className="container" style={{ padding: "2.5rem 1.5rem" }}>
        
        {/* 2. EXECUTIVE METRIC KPI TILES */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem", marginBottom: "2.5rem" }}>
          
          {/* Card 1: Total Platform GMV */}
          <div
            style={{
              background: "#FFFFFF",
              border: "1.5px solid #E2E8F0",
              borderRadius: "20px",
              padding: "1.75rem",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)",
              position: "relative",
              overflow: "hidden"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Total Marketplace GMV
              </span>
              <div style={{ background: "#F0FDFA", color: "#0D9488", width: "42px", height: "42px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #CCFBF1" }}>
                <TrendingUp size={22} />
              </div>
            </div>
            <div style={{ fontSize: "2.2rem", fontWeight: 900, color: "#0F172A", letterSpacing: "-0.02em" }}>
              {formatPrice(totalGMV)}
            </div>
            <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.78rem" }}>
              <span style={{ background: "#DCFCE7", color: "#15803D", padding: "0.15rem 0.5rem", borderRadius: "6px", fontWeight: 800, border: "1px solid #BBF7D0" }}>
                +14.8%
              </span>
              <span style={{ color: "#64748B" }}>Gross Island transactions</span>
            </div>
          </div>

          {/* Card 2: 0% Platform Commission Policy */}
          <div
            style={{
              background: "#FFFFFF",
              border: "1.5px solid #E2E8F0",
              borderRadius: "20px",
              padding: "1.75rem",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#059669", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Commission Policy
              </span>
              <div style={{ background: "#ECFDF5", color: "#059669", width: "42px", height: "42px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #A7F3D0" }}>
                <CheckCircle2 size={22} />
              </div>
            </div>
            <div style={{ fontSize: "2.2rem", fontWeight: 900, color: "#059669", letterSpacing: "-0.02em" }}>
              0% Take-Rate
            </div>
            <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.78rem", color: "#64748B" }}>
              <span>100% of order revenue is received directly by vendors</span>
            </div>
          </div>

          {/* Card 3: Merchant Ecosystem */}
          <div
            style={{
              background: "#FFFFFF",
              border: "1.5px solid #E2E8F0",
              borderRadius: "20px",
              padding: "1.75rem",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0284C7", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Merchant Network
              </span>
              <div style={{ background: "#F0F9FF", color: "#0284C7", width: "42px", height: "42px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #BAE6FD" }}>
                <Store size={22} />
              </div>
            </div>
            <div style={{ fontSize: "2.2rem", fontWeight: 900, color: "#0F172A", letterSpacing: "-0.02em" }}>
              {vendors.length} <span style={{ fontSize: "1rem", color: "#64748B", fontWeight: 600 }}>Stores</span>
            </div>
            <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.78rem" }}>
              <span style={{ color: "#0284C7", fontWeight: 700 }}>{verifiedVendorsCount} Verified</span>
              <span style={{ color: "#CBD5E1" }}>•</span>
              <span style={{ color: pendingApprovalsCount > 0 ? "#D97706" : "#166534", fontWeight: 700 }}>
                {pendingApprovalsCount > 0 ? `${pendingApprovalsCount} Awaiting Review` : "100% Up to Date"}
              </span>
            </div>
          </div>

          {/* Card 4: Orders & Logistics Volume */}
          <div
            style={{
              background: "#FFFFFF",
              border: "1.5px solid #E2E8F0",
              borderRadius: "20px",
              padding: "1.75rem",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#7C3AED", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Audited Orders Pipeline
              </span>
              <div style={{ background: "#FAF5FF", color: "#7C3AED", width: "42px", height: "42px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #E9D5FF" }}>
                <Package size={22} />
              </div>
            </div>
            <div style={{ fontSize: "2.2rem", fontWeight: 900, color: "#0F172A", letterSpacing: "-0.02em" }}>
              {orders.length} <span style={{ fontSize: "1rem", color: "#64748B", fontWeight: 600 }}>Total</span>
            </div>
            <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.78rem" }}>
              <span style={{ color: "#166534", fontWeight: 700 }}>{completedOrders.length} Completed</span>
              <span style={{ color: "#CBD5E1" }}>•</span>
              <span style={{ color: "#D97706", fontWeight: 700 }}>{pendingOrders.length} In Progress</span>
            </div>
          </div>

        </div>

        {/* 3. GOVERNANCE COMMAND MATRIX */}
        <div style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
            <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Compass size={20} color="#D97706" /> Platform Management Portals
            </h2>
            <span style={{ fontSize: "0.8rem", color: "#64748B" }}>Select a module to govern and audit</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "1.25rem" }}>
            
            {/* Action 1: Stores & Licensing */}
            <div
              onClick={() => setActiveTab("admin-vendors")}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid #E2E8F0",
                borderRadius: "18px",
                padding: "1.5rem",
                cursor: "pointer",
                transition: "all 0.25s ease",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                position: "relative"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#0D9488";
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(13, 148, 136, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#E2E8F0";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.03)";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                <div style={{ background: "#F0FDFA", color: "#0D9488", padding: "0.6rem", borderRadius: "12px", display: "inline-flex", border: "1px solid #CCFBF1" }}>
                  <Store size={22} />
                </div>
                {pendingApprovalsCount > 0 ? (
                  <span style={{ background: "#D97706", color: "#FFFFFF", fontWeight: 800, fontSize: "0.74rem", padding: "0.2rem 0.6rem", borderRadius: "999px" }}>
                    {pendingApprovalsCount} Needs Approval
                  </span>
                ) : (
                  <span style={{ background: "#DCFCE7", color: "#15803D", fontWeight: 800, fontSize: "0.74rem", padding: "0.2rem 0.6rem", borderRadius: "999px", border: "1px solid #BBF7D0" }}>
                    All Approved
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.35rem" }}>
                Vendor Stores & Licensing
              </h3>
              <p style={{ fontSize: "0.84rem", color: "#64748B", lineHeight: 1.5, marginBottom: "1rem" }}>
                Approve new island artisan registrations, toggle verified badges, and inspect individual merchant store credentials.
              </p>
              <div style={{ color: "#0D9488", fontSize: "0.82rem", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                Manage Artisan Directory <ArrowRight size={14} />
              </div>
            </div>

            {/* Action 2: Customer Reviews Moderation */}
            <div
              onClick={() => setActiveTab("admin-reviews")}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid #E2E8F0",
                borderRadius: "18px",
                padding: "1.5rem",
                cursor: "pointer",
                transition: "all 0.25s ease",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#D97706";
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(217, 119, 6, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#E2E8F0";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.03)";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                <div style={{ background: "#FFFBEB", color: "#D97706", padding: "0.6rem", borderRadius: "12px", display: "inline-flex", border: "1px solid #FEF3C7" }}>
                  <Star size={22} fill="#D97706" />
                </div>
                <span style={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600 }}>
                  {reviews.length} Total Reviews
                </span>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.35rem" }}>
                Customer Reviews & Ratings
              </h3>
              <p style={{ fontSize: "0.84rem", color: "#64748B", lineHeight: 1.5, marginBottom: "1rem" }}>
                Moderate shopper feedback, inspect artisan star ratings, and remove inappropriate review content.
              </p>
              <div style={{ color: "#D97706", fontSize: "0.82rem", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                Moderate Reviews <ArrowRight size={14} />
              </div>
            </div>

            {/* Action 3: Global Orders */}
            <div
              onClick={() => setActiveTab("admin-orders")}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid #E2E8F0",
                borderRadius: "18px",
                padding: "1.5rem",
                cursor: "pointer",
                transition: "all 0.25s ease",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#0284C7";
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(2, 132, 199, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#E2E8F0";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.03)";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                <div style={{ background: "#F0F9FF", color: "#0284C7", padding: "0.6rem", borderRadius: "12px", display: "inline-flex", border: "1px solid #BAE6FD" }}>
                  <Package size={22} />
                </div>
                <span style={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 600 }}>
                  Island-wide Dispatch
                </span>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.35rem" }}>
                Global Order & Transaction Stream
              </h3>
              <p style={{ fontSize: "0.84rem", color: "#64748B", lineHeight: 1.5, marginBottom: "1rem" }}>
                Inspect live statuses, filter by vendor or district, track payment states, and download CSV summaries.
              </p>
              <div style={{ color: "#0284C7", fontSize: "0.82rem", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                Inspect Orders Stream <ArrowRight size={14} />
              </div>
            </div>

            {/* Action 4: Monthly Financial Reports */}
            <div
              onClick={() => setActiveTab("admin-reports")}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid #E2E8F0",
                borderRadius: "18px",
                padding: "1.5rem",
                cursor: "pointer",
                transition: "all 0.25s ease",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#15803D";
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(21, 128, 61, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#E2E8F0";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.03)";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                <div style={{ background: "#DCFCE7", color: "#15803D", padding: "0.6rem", borderRadius: "12px", display: "inline-flex", border: "1px solid #BBF7D0" }}>
                  <TrendingUp size={22} />
                </div>
                <span style={{ background: "#DCFCE7", color: "#15803D", fontSize: "0.74rem", fontWeight: 800, padding: "0.2rem 0.5rem", borderRadius: "6px", border: "1px solid #BBF7D0" }}>
                  CSV Export
                </span>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.35rem" }}>
                District Revenue & Analytics
              </h3>
              <p style={{ fontSize: "0.84rem", color: "#64748B", lineHeight: 1.5, marginBottom: "1rem" }}>
                District-by-district sales volume, automated month-end settlement statements, and Cayman tax-free summaries.
              </p>
              <div style={{ color: "#15803D", fontSize: "0.82rem", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                Generate Financial Reports <ArrowRight size={14} />
              </div>
            </div>

          </div>
        </div>

        {/* 3.5 STOREFRONT VISIBILITY & PROMO CODE CONTROLS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
          {/* Special Offers Visibility Toggle */}
          <div style={{ background: "#FFFFFF", borderRadius: "20px", border: "1.5px solid #E2E8F0", padding: "1.5rem", boxShadow: "0 2px 10px rgba(0,0,0,0.04)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#0D9488", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Homepage Section Switch
                </span>
                <span style={{
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  padding: "0.2rem 0.65rem",
                  borderRadius: "999px",
                  background: showSpecialOffers ? "#DCFCE7" : "#F1F5F9",
                  color: showSpecialOffers ? "#15803D" : "#475569",
                  border: `1px solid ${showSpecialOffers ? "#BBF7D0" : "#CBD5E1"}`
                }}>
                  {showSpecialOffers ? "VISIBLE LIVE" : "HIDDEN"}
                </span>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.35rem" }}>
                Special Offers & Flash Deals
              </h3>
              <p style={{ fontSize: "0.84rem", color: "#64748B", lineHeight: 1.5 }}>
                Toggle whether the &ldquo;Special Offers&rdquo; section and &ldquo;Flash Deals&rdquo; navigation link appear on the live customer storefront.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid #F1F5F9" }}>
              <button
                type="button"
                onClick={toggleSpecialOffers}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.6rem 1.1rem",
                  borderRadius: "10px",
                  border: "none",
                  background: showSpecialOffers ? "#0D9488" : "#334155",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  fontSize: "0.84rem",
                  cursor: "pointer"
                }}
              >
                <Power size={15} />
                <span>{showSpecialOffers ? "Turn OFF Special Offers" : "Turn ON Special Offers"}</span>
              </button>

              {pendingComplaintsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("admin-vendors")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.55rem 0.85rem",
                    borderRadius: "10px",
                    border: "1px solid #FECACA",
                    background: "#FEF2F2",
                    color: "#B91C1C",
                    fontWeight: 800,
                    fontSize: "0.78rem",
                    cursor: "pointer"
                  }}
                >
                  <AlertTriangle size={14} />
                  <span>{pendingComplaintsCount} Fraud Alert{pendingComplaintsCount > 1 ? "s" : ""}</span>
                </button>
              )}
            </div>
          </div>

          {/* Promo & Coupon Codes Manager */}
          <div style={{ background: "#FFFFFF", borderRadius: "20px", border: "1.5px solid #E2E8F0", padding: "1.5rem", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Tag size={18} color="#7C3AED" /> Checkout Promo & Coupon Codes
              </h3>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748B" }}>
                {coupons.filter((c) => c.active).length} Active
              </span>
            </div>

            <form onSubmit={handleCreateCoupon} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(95px, 1fr))", gap: "0.45rem", marginBottom: "0.9rem" }}>
              <input
                type="text"
                placeholder="CODE (e.g. SAVE15)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                style={{ padding: "0.5rem 0.65rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.8rem", fontWeight: 700 }}
              />
              <select
                value={newVendorId}
                onChange={(e) => setNewVendorId(e.target.value)}
                style={{ padding: "0.5rem 0.5rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.78rem", fontWeight: 600 }}
              >
                <option value="all">All Stores (Platform)</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.store_name}</option>
                ))}
              </select>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                style={{ padding: "0.5rem 0.5rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.78rem", fontWeight: 600 }}
              >
                <option value="percent">% Off</option>
                <option value="fixed">CI$ Off</option>
              </select>
              <input
                type="number"
                min="1"
                step="0.5"
                placeholder="Val"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                style={{ padding: "0.5rem 0.55rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.8rem" }}
              />
              <input
                type="number"
                min="0"
                placeholder="Min CI$"
                value={newMinOrder}
                onChange={(e) => setNewMinOrder(e.target.value)}
                style={{ padding: "0.5rem 0.55rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.8rem" }}
              />
              <button
                type="submit"
                style={{
                  background: "#7C3AED",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.5rem 0.75rem",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.25rem"
                }}
              >
                <Plus size={14} /> Add
              </button>
            </form>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", maxHeight: "155px", overflowY: "auto" }}>
              {coupons.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    padding: "0.5rem 0.7rem",
                    borderRadius: "10px",
                    background: c.active ? "#F8FAFC" : "#F1F5F9",
                    border: "1px solid #E2E8F0",
                    fontSize: "0.8rem"
                  }}
                >
                  <div>
                    <strong style={{ color: "#0F172A", fontFamily: "monospace", fontSize: "0.85rem" }}>{c.code}</strong>
                    <span style={{ color: "#64748B", marginLeft: "0.5rem", fontSize: "0.75rem" }}>
                      {c.discount_type === "percent" ? `${c.discount_value}% off` : `CI$${c.discount_value} off`}
                      {c.min_order > 0 ? ` (Min CI$${c.min_order})` : ""}
                      {" • "}
                      <strong style={{ color: "#7C3AED" }}>{c.vendor_name || "All Stores"}</strong>
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => toggleCoupon(c.id)}
                      style={{
                        border: "none",
                        borderRadius: "6px",
                        padding: "0.25rem 0.55rem",
                        fontSize: "0.72rem",
                        fontWeight: 800,
                        cursor: "pointer",
                        background: c.active ? "#DCFCE7" : "#E2E8F0",
                        color: c.active ? "#15803D" : "#475569"
                      }}
                    >
                      {c.active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c.id)}
                      aria-label={`Delete ${c.code}`}
                      style={{ border: "none", background: "transparent", color: "#EF4444", cursor: "pointer", padding: "0.2rem" }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3.6 HOMEPAGE FEATURED & SPECIAL OFFERS CURATOR */}
        <div style={{ background: "#FFFFFF", borderRadius: "20px", border: "1.5px solid #E2E8F0", padding: "1.5rem", boxShadow: "0 2px 10px rgba(0,0,0,0.04)", marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
            <div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.45rem", margin: 0 }}>
                <Star size={18} color="#F59E0B" fill="#F59E0B" />
                <span>Homepage Featured &amp; Special Offers Curator</span>
                <span style={{
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  padding: "0.2rem 0.6rem",
                  borderRadius: "999px",
                  background: featuredProductsCount >= 10 ? "#FEF3C7" : "#F0FDFA",
                  color: featuredProductsCount >= 10 ? "#B45309" : "#0D9488",
                  border: `1px solid ${featuredProductsCount >= 10 ? "#FDE68A" : "#CCFBF1"}`
                }}>
                  Featured: {featuredProductsCount}/10
                </span>
                <span style={{
                  fontSize: "0.74rem",
                  fontWeight: 800,
                  padding: "0.2rem 0.6rem",
                  borderRadius: "999px",
                  background: "#FFF7ED",
                  color: "#C2410C",
                  border: "1px solid #FED7AA"
                }}>
                  Offers: {specialOffersCount}
                </span>
              </h3>
              <p style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "0.25rem" }}>
                Select up to 10 products for the &ldquo;Featured&rdquo; section and pick which items appear in &ldquo;Special Offers &amp; Deals&rdquo; (controlled by the ON/OFF switch above).
              </p>
            </div>

            <input
              type="text"
              placeholder="Filter by product, store, or category..."
              value={featuredSearch}
              onChange={(e) => setFeaturedSearch(e.target.value)}
              style={{
                padding: "0.5rem 0.85rem",
                borderRadius: "10px",
                border: "1px solid #CBD5E1",
                fontSize: "0.82rem",
                minWidth: "240px",
                outline: "none"
              }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: "0.65rem", maxHeight: "290px", overflowY: "auto", paddingRight: "0.25rem" }}>
            {filteredFeaturedCandidates.map((prod) => (
              <div
                key={prod.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.6rem",
                  padding: "0.55rem 0.75rem",
                  borderRadius: "12px",
                  border: prod.featured || prod.is_special_offer ? "1.5px solid #F59E0B" : "1px solid #E2E8F0",
                  background: prod.featured ? "#FFFBEB" : prod.is_special_offer ? "#FFF7ED" : "#F8FAFC"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
                  <img
                    src={prod.images?.[0] || prod.image || prod.image_url}
                    alt={prod.title}
                    style={{ width: "38px", height: "38px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {prod.title}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {prod.vendor_name} • {formatPrice(prod.price)}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => toggleProductFeatured(prod.id)}
                    style={{
                      border: "none",
                      borderRadius: "8px",
                      padding: "0.35rem 0.55rem",
                      fontSize: "0.71rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      background: prod.featured ? "#F59E0B" : "#E2E8F0",
                      color: prod.featured ? "#FFFFFF" : "#334155"
                    }}
                  >
                    {prod.featured ? "★ Featured" : "+ Feature"}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleProductSpecialOffer(prod.id)}
                    style={{
                      border: "none",
                      borderRadius: "8px",
                      padding: "0.35rem 0.55rem",
                      fontSize: "0.71rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      background: prod.is_special_offer ? "#EA580C" : "#E2E8F0",
                      color: prod.is_special_offer ? "#FFFFFF" : "#334155"
                    }}
                  >
                    {prod.is_special_offer ? "🔥 Offer" : "+ Offer"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3.7 HERO SLIDER BANNERS MANAGER (RECOMMENDED FIXED SIZE: 1440 x 440 px) */}
        <div style={{ background: "#FFFFFF", borderRadius: "20px", border: "1.5px solid #E2E8F0", padding: "1.5rem", boxShadow: "0 2px 10px rgba(0,0,0,0.04)", marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
            <div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", gap: "0.45rem", margin: 0 }}>
                <ImageIcon size={18} color="#0284C7" />
                <span>Homepage Hero Slider Banners</span>
                <span style={{
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  padding: "0.2rem 0.65rem",
                  borderRadius: "999px",
                  background: "#EFF6FF",
                  color: "#1D4ED8",
                  border: "1px solid #BFDBFE"
                }}>
                  Fixed Size: 1440 × 440 px (16:5 Ratio)
                </span>
              </h3>
              <p style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "0.25rem" }}>
                Share exact dimension <strong>1440 × 440 px</strong> (or 2880 × 880 px HD, JPG/PNG/WebP) with vendors/designers so all banner slides remain crisp without cropping.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddBannerUrl} style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", marginBottom: "1rem" }}>
            <input
              type="text"
              placeholder="Banner Title / Alt Text (optional)"
              value={newBannerAlt}
              onChange={(e) => setNewBannerAlt(e.target.value)}
              style={{ flex: "1 1 180px", padding: "0.5rem 0.75rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.82rem" }}
            />
            <input
              type="url"
              placeholder="Paste Banner Image URL (1440 x 440 px)"
              value={newBannerUrl}
              onChange={(e) => setNewBannerUrl(e.target.value)}
              style={{ flex: "2 1 240px", padding: "0.5rem 0.75rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.82rem" }}
            />
            <button
              type="submit"
              style={{
                background: "#0284C7",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "10px",
                padding: "0.5rem 0.9rem",
                fontSize: "0.8rem",
                fontWeight: 800,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem"
              }}
            >
              <Plus size={14} /> Add URL
            </button>
            <label
              style={{
                background: "#0F172A",
                color: "#FFFFFF",
                borderRadius: "10px",
                padding: "0.5rem 0.9rem",
                fontSize: "0.8rem",
                fontWeight: 800,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem"
              }}
            >
              <Upload size={14} /> Upload 1440×440 Image
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => handleBannerFileUpload(e.target.files?.[0])}
              />
            </label>
          </form>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: "0.85rem" }}>
            {heroBanners.map((b, idx) => (
              <div
                key={b.id || idx}
                style={{
                  border: "1px solid #E2E8F0",
                  borderRadius: "12px",
                  overflow: "hidden",
                  background: "#F8FAFC"
                }}
              >
                <div style={{ position: "relative", aspectRatio: "1440 / 440", background: "#0F172A" }}>
                  <img src={b.src} alt={b.alt} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  <span style={{ position: "absolute", top: "6px", left: "6px", background: "rgba(15, 23, 42, 0.78)", color: "#FFFFFF", fontSize: "0.68rem", fontWeight: 800, padding: "0.15rem 0.45rem", borderRadius: "6px" }}>
                    Slide #{idx + 1}
                  </span>
                </div>
                <div style={{ padding: "0.5rem 0.7rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#334155", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {b.alt || `Banner Slide ${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteHeroBanner(b.id)}
                    style={{ border: "none", background: "transparent", color: "#EF4444", cursor: "pointer", padding: "0.2rem", flexShrink: 0 }}
                    title="Remove Slide"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. REAL-TIME AUDIT STREAM */}
        <div style={{ background: "#FFFFFF", borderRadius: "20px", border: "1.5px solid #E2E8F0", padding: "1.75rem", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0F172A" }}>Recent Global Marketplace Stream</h3>
              <p style={{ fontSize: "0.82rem", color: "#64748B" }}>Chronological record of orders placed across Grand Cayman stores</p>
            </div>
            <button
              onClick={() => setActiveTab("admin-orders")}
              style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", color: "#475569", padding: "0.4rem 0.85rem", borderRadius: "8px", fontSize: "0.8rem", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem", fontWeight: 700 }}
            >
              <span>Full Order Ledger</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E2E8F0", color: "#475569", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  <th style={{ padding: "0.85rem 1rem" }}>Order ID</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Method</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Store</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Customer</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Total</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Commission</th>
                  <th style={{ padding: "0.85rem 1rem", textAlign: "right" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                    <td style={{ padding: "0.85rem 1rem", fontWeight: 700, color: "#0F172A" }}>{o.id}</td>
                    <td style={{ padding: "0.85rem 1rem" }}>
                      <span style={{
                        background: "#F0FDFA",
                        color: "#0D9488",
                        border: "1px solid #CCFBF1",
                        fontSize: "0.72rem",
                        fontWeight: 800,
                        padding: "0.2rem 0.55rem",
                        borderRadius: "6px"
                      }}>
                        Direct WhatsApp
                      </span>
                    </td>
                    <td style={{ padding: "0.85rem 1rem", color: "#334155", fontWeight: 600 }}>{o.vendor_name}</td>
                    <td style={{ padding: "0.85rem 1rem", color: "#64748B" }}>{o.customer_name}</td>
                    <td style={{ padding: "0.85rem 1rem", fontWeight: 800, color: "#0F172A" }}>${(o.total_amount || 0).toFixed(2)} KYD</td>
                    <td style={{ padding: "0.85rem 1rem", color: "#059669", fontWeight: 700 }}>$0.00 (0%)</td>
                    <td style={{ padding: "0.85rem 1rem", textAlign: "right" }}>
                      <span style={{
                        background: o.status === "Completed" ? "#DCFCE7" : "#FEF3C7",
                        color: o.status === "Completed" ? "#15803D" : "#B45309",
                        border: `1px solid ${o.status === "Completed" ? "#BBF7D0" : "#FDE68A"}`,
                        fontSize: "0.74rem",
                        fontWeight: 800,
                        padding: "0.2rem 0.6rem",
                        borderRadius: "6px"
                      }}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
