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
  const [dashboardSection, setDashboardSection] = useState("overview");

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
    <div style={{ background: "#FAFBFD", minHeight: "100vh", color: "#0F172A", paddingBottom: "4rem" }}>

      {/* 1. CLEAN COMPACT ADMIN HEADER */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid rgba(15, 23, 42, 0.06)", padding: "1.75rem 1.25rem 1.5rem" }}>
        <div className="container" style={{ maxWidth: "1280px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#B45309", fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                <ShieldCheck size={14} /> SuperAdmin Workspace
              </div>
              <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "#0F172A", margin: 0, letterSpacing: "-0.02em" }}>
                Platform Overview &amp; Controls
              </h1>
              <p style={{ color: "#64748B", fontSize: "0.88rem", margin: "0.25rem 0 0" }}>
                Approve stores, manage homepage Featured &amp; Special Offers, coupons, banners, and orders.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap" }}>
              {pendingApprovalsCount > 0 && (
                <button
                  onClick={() => setActiveTab("admin-vendors")}
                  style={{
                    background: "#FEF3C7",
                    color: "#B45309",
                    fontWeight: 800,
                    padding: "0.55rem 1rem",
                    borderRadius: "10px",
                    border: "1px solid #FDE68A",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.82rem"
                  }}
                >
                  <AlertCircle size={15} />
                  <span>{pendingApprovalsCount} Pending Store{pendingApprovalsCount > 1 ? "s" : ""}</span>
                </button>
              )}

              {pendingComplaintsCount > 0 && (
                <button
                  onClick={() => setActiveTab("admin-vendors")}
                  style={{
                    background: "#FEF2F2",
                    color: "#B91C1C",
                    fontWeight: 800,
                    padding: "0.55rem 1rem",
                    borderRadius: "10px",
                    border: "1px solid #FECACA",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.82rem"
                  }}
                >
                  <AlertTriangle size={15} />
                  <span>{pendingComplaintsCount} Fraud Report{pendingComplaintsCount > 1 ? "s" : ""}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "1280px", padding: "1.75rem 1.25rem" }}>

        {/* 2. CLEAN 4-CARD SUMMARY ROW */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "1rem", marginBottom: "1.75rem" }}>
          <div style={{ background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.25rem", boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)" }}>
            <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase", marginBottom: "0.35rem" }}>Total Sales (GMV)</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0F172A" }}>{formatPrice(totalGMV)}</div>
            <div style={{ fontSize: "0.76rem", color: "#64748B", marginTop: "0.25rem" }}>0% Marketplace Commission</div>
          </div>

          <div
            onClick={() => setActiveTab("admin-vendors")}
            style={{ background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.25rem", boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)", cursor: "pointer" }}
          >
            <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#0284C7", textTransform: "uppercase", marginBottom: "0.35rem" }}>Registered Stores</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0F172A" }}>{vendors.length} Stores</div>
            <div style={{ fontSize: "0.76rem", color: pendingApprovalsCount > 0 ? "#D97706" : "#059669", fontWeight: 700, marginTop: "0.25rem" }}>
              {activeVendorsCount} Active • {pendingApprovalsCount} Pending Approval
            </div>
          </div>

          <div
            onClick={() => setActiveTab("admin-orders")}
            style={{ background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.25rem", boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)", cursor: "pointer" }}
          >
            <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#7C3AED", textTransform: "uppercase", marginBottom: "0.35rem" }}>Customer Orders</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0F172A" }}>{orders.length} Orders</div>
            <div style={{ fontSize: "0.76rem", color: "#64748B", marginTop: "0.25rem" }}>
              {completedOrders.length} Completed • {pendingOrders.length} In Progress
            </div>
          </div>

          <div
            onClick={() => setDashboardSection("homepage")}
            style={{ background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.25rem", boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)", cursor: "pointer" }}
          >
            <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#0D9488", textTransform: "uppercase", marginBottom: "0.35rem" }}>Homepage Promotions</div>
            <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0F172A" }}>{featuredProductsCount}/10 Featured</div>
            <div style={{ fontSize: "0.76rem", color: showSpecialOffers ? "#059669" : "#64748B", fontWeight: 700, marginTop: "0.25rem" }}>
              Special Offers: {showSpecialOffers ? "ON" : "OFF"} • {coupons.filter((c) => c.active).length} Coupons
            </div>
          </div>
        </div>

        {/* 3. CLEAN SUB-SECTION NAVIGATION TABS (Prevents Page Congestion) */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.5rem", borderBottom: "1px solid #E2E8F0", paddingBottom: "0.75rem" }}>
          {[
            { id: "overview", label: "Overview & Recent Orders" },
            { id: "homepage", label: `Featured & Special Offers (${featuredProductsCount}/10)` },
            { id: "coupons", label: `Promo & Coupon Codes (${coupons.length})` },
            { id: "banners", label: `Hero Slider Banners (${heroBanners.length})` }
          ].map((tab) => {
            const active = dashboardSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDashboardSection(tab.id)}
                style={{
                  padding: "0.6rem 1.1rem",
                  borderRadius: "10px",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  border: active ? "1px solid #0F172A" : "1px solid rgba(15, 23, 42, 0.08)",
                  background: active ? "#0F172A" : "#FFFFFF",
                  color: active ? "#FFFFFF" : "#475569",
                  transition: "all 0.15s ease"
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & RECENT ORDERS */}
        {dashboardSection === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
              <button
                type="button"
                onClick={() => setActiveTab("admin-vendors")}
                style={{ textAlign: "left", background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.2rem", cursor: "pointer", boxShadow: "0 2px 8px rgba(15,23,42,0.03)" }}
              >
                <div style={{ fontWeight: 800, color: "#0D9488", fontSize: "0.95rem", marginBottom: "0.25rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>Approve &amp; Manage Vendors</span>
                  <ArrowRight size={15} />
                </div>
                <div style={{ fontSize: "0.8rem", color: "#64748B" }}>Verify uploaded licenses, storefront photos, and review fraud alerts.</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("admin-orders")}
                style={{ textAlign: "left", background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.2rem", cursor: "pointer", boxShadow: "0 2px 8px rgba(15,23,42,0.03)" }}
              >
                <div style={{ fontWeight: 800, color: "#0284C7", fontSize: "0.95rem", marginBottom: "0.25rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>Inspect All Orders</span>
                  <ArrowRight size={15} />
                </div>
                <div style={{ fontSize: "0.8rem", color: "#64748B" }}>Track customer orders across stores and check applied coupon discounts.</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("admin-reviews")}
                style={{ textAlign: "left", background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.2rem", cursor: "pointer", boxShadow: "0 2px 8px rgba(15,23,42,0.03)" }}
              >
                <div style={{ fontWeight: 800, color: "#D97706", fontSize: "0.95rem", marginBottom: "0.25rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>Moderate Reviews</span>
                  <ArrowRight size={15} />
                </div>
                <div style={{ fontSize: "0.8rem", color: "#64748B" }}>Review {reviews.length} customer reviews and resolve flagged items.</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("admin-reports")}
                style={{ textAlign: "left", background: "#FFFFFF", border: "1px solid rgba(15, 23, 42, 0.06)", borderRadius: "16px", padding: "1.2rem", cursor: "pointer", boxShadow: "0 2px 8px rgba(15,23,42,0.03)" }}
              >
                <div style={{ fontWeight: 800, color: "#15803D", fontSize: "0.95rem", marginBottom: "0.25rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>Revenue &amp; CSV Reports</span>
                  <ArrowRight size={15} />
                </div>
                <div style={{ fontSize: "0.8rem", color: "#64748B" }}>View district breakdown and download monthly marketplace summaries.</div>
              </button>
            </div>

            {/* Recent Global Orders Table */}
            <div style={{ background: "#FFFFFF", borderRadius: "18px", border: "1px solid rgba(15, 23, 42, 0.06)", padding: "1.5rem", boxShadow: "0 2px 10px rgba(15,23,42,0.03)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0F172A", margin: 0 }}>Recent Marketplace Orders</h3>
                  <p style={{ fontSize: "0.8rem", color: "#64748B", margin: "0.2rem 0 0" }}>Latest orders placed by customers</p>
                </div>
                <button
                  onClick={() => setActiveTab("admin-orders")}
                  style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", color: "#475569", padding: "0.45rem 0.85rem", borderRadius: "8px", fontSize: "0.8rem", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem", fontWeight: 700 }}
                >
                  <span>Full Order Ledger</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              {orders.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2rem", color: "#64748B", fontSize: "0.88rem", background: "#FAFBFD", borderRadius: "12px" }}>
                  No new orders placed yet. Orders placed at Checkout will appear here instantly.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E2E8F0", color: "#64748B", fontSize: "0.74rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        <th style={{ padding: "0.75rem 1rem" }}>Order ID</th>
                        <th style={{ padding: "0.75rem 1rem" }}>Channel</th>
                        <th style={{ padding: "0.75rem 1rem" }}>Store</th>
                        <th style={{ padding: "0.75rem 1rem" }}>Customer</th>
                        <th style={{ padding: "0.75rem 1rem" }}>Total</th>
                        <th style={{ padding: "0.75rem 1rem", textAlign: "right" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                          <td style={{ padding: "0.8rem 1rem", fontWeight: 700, color: "#0F172A" }}>{o.id}</td>
                          <td style={{ padding: "0.8rem 1rem" }}>
                            <span style={{ background: "#F0FDFA", color: "#0D9488", border: "1px solid #CCFBF1", fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.5rem", borderRadius: "6px" }}>
                              Direct WhatsApp
                            </span>
                          </td>
                          <td style={{ padding: "0.8rem 1rem", color: "#334155", fontWeight: 600 }}>{o.vendor_name}</td>
                          <td style={{ padding: "0.8rem 1rem", color: "#64748B" }}>{o.customer_name}</td>
                          <td style={{ padding: "0.8rem 1rem", fontWeight: 800, color: "#0F172A" }}>${(o.total_amount || 0).toFixed(2)} KYD</td>
                          <td style={{ padding: "0.8rem 1rem", textAlign: "right" }}>
                            <span style={{
                              background: o.status === "Completed" ? "#DCFCE7" : "#FEF3C7",
                              color: o.status === "Completed" ? "#15803D" : "#B45309",
                              fontSize: "0.72rem",
                              fontWeight: 800,
                              padding: "0.2rem 0.55rem",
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
              )}
            </div>
          </div>
        )}

        {/* TAB 2: HOMEPAGE FEATURED & SPECIAL OFFERS */}
        {dashboardSection === "homepage" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Special Offers Visibility Switch Card */}
            <div style={{ background: "#FFFFFF", borderRadius: "18px", border: "1px solid rgba(15, 23, 42, 0.06)", padding: "1.5rem", boxShadow: "0 2px 10px rgba(15,23,42,0.03)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.3rem" }}>
                  <h3 style={{ fontSize: "1.12rem", fontWeight: 800, color: "#0F172A", margin: 0 }}>
                    Special Offers &amp; Flash Deals Section
                  </h3>
                  <span style={{
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    padding: "0.18rem 0.6rem",
                    borderRadius: "999px",
                    background: showSpecialOffers ? "#DCFCE7" : "#F1F5F9",
                    color: showSpecialOffers ? "#15803D" : "#475569"
                  }}>
                    {showSpecialOffers ? "ON (VISIBLE LIVE)" : "OFF (HIDDEN)"}
                  </span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "#64748B", margin: 0 }}>
                  Turn the entire &ldquo;Special Offers &amp; Deals&rdquo; section ON or OFF across the customer storefront anytime.
                </p>
              </div>

              <button
                type="button"
                onClick={toggleSpecialOffers}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.65rem 1.2rem",
                  borderRadius: "10px",
                  border: "none",
                  background: showSpecialOffers ? "#0D9488" : "#334155",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  cursor: "pointer"
                }}
              >
                <Power size={15} />
                <span>{showSpecialOffers ? "Turn OFF Special Offers" : "Turn ON Special Offers"}</span>
              </button>
            </div>

            {/* Featured & Special Offers Product Curator */}
            <div style={{ background: "#FFFFFF", borderRadius: "18px", border: "1px solid rgba(15, 23, 42, 0.06)", padding: "1.5rem", boxShadow: "0 2px 10px rgba(15,23,42,0.03)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.15rem" }}>
                <div>
                  <h3 style={{ fontSize: "1.12rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.45rem", margin: 0 }}>
                    <Star size={18} color="#F59E0B" fill="#F59E0B" />
                    <span>Homepage Product Selector</span>
                    <span style={{ fontSize: "0.74rem", fontWeight: 800, padding: "0.2rem 0.6rem", borderRadius: "999px", background: "#FEF3C7", color: "#B45309" }}>
                      Featured: {featuredProductsCount}/10
                    </span>
                    <span style={{ fontSize: "0.74rem", fontWeight: 800, padding: "0.2rem 0.6rem", borderRadius: "999px", background: "#FFF7ED", color: "#C2410C" }}>
                      Special Offers: {specialOffersCount}
                    </span>
                  </h3>
                  <p style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "0.25rem" }}>
                    Pick up to 10 products for &ldquo;Featured&rdquo; and choose which items appear under &ldquo;Special Offers&rdquo;.
                  </p>
                </div>

                <input
                  type="text"
                  placeholder="Search product, store, or category..."
                  value={featuredSearch}
                  onChange={(e) => setFeaturedSearch(e.target.value)}
                  style={{ padding: "0.55rem 0.9rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.84rem", minWidth: "250px", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 350px), 1fr))", gap: "0.75rem", maxHeight: "420px", overflowY: "auto" }}>
                {filteredFeaturedCandidates.map((prod) => (
                  <div
                    key={prod.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.65rem",
                      padding: "0.65rem 0.85rem",
                      borderRadius: "12px",
                      border: prod.featured || prod.is_special_offer ? "1.5px solid #F59E0B" : "1px solid #E2E8F0",
                      background: prod.featured ? "#FFFBEB" : prod.is_special_offer ? "#FFF7ED" : "#FAFBFD"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
                      <img src={prod.images?.[0] || prod.image || prod.image_url} alt={prod.title} style={{ width: "42px", height: "42px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{prod.title}</div>
                        <div style={{ fontSize: "0.74rem", color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{prod.vendor_name} • {formatPrice(prod.price)}</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => toggleProductFeatured(prod.id)}
                        style={{ border: "none", borderRadius: "8px", padding: "0.4rem 0.65rem", fontSize: "0.74rem", fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap", background: prod.featured ? "#F59E0B" : "#E2E8F0", color: prod.featured ? "#FFFFFF" : "#334155" }}
                      >
                        {prod.featured ? "★ Featured" : "+ Feature"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleProductSpecialOffer(prod.id)}
                        style={{ border: "none", borderRadius: "8px", padding: "0.4rem 0.65rem", fontSize: "0.74rem", fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap", background: prod.is_special_offer ? "#EA580C" : "#E2E8F0", color: prod.is_special_offer ? "#FFFFFF" : "#334155" }}
                      >
                        {prod.is_special_offer ? "🔥 Offer" : "+ Offer"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROMO & COUPON CODES */}
        {dashboardSection === "coupons" && (
          <div style={{ background: "#FFFFFF", borderRadius: "18px", border: "1px solid rgba(15, 23, 42, 0.06)", padding: "1.5rem", boxShadow: "0 2px 10px rgba(15,23,42,0.03)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <div>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", gap: "0.45rem", margin: 0 }}>
                  <Tag size={18} color="#7C3AED" /> Checkout Promo &amp; Coupon Codes
                </h3>
                <p style={{ fontSize: "0.82rem", color: "#64748B", margin: "0.2rem 0 0" }}>
                  Create platform-wide discounts or store-specific promo codes applied at Checkout.
                </p>
              </div>
              <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#7C3AED", background: "#F5F3FF", padding: "0.3rem 0.75rem", borderRadius: "999px" }}>
                {coupons.filter((c) => c.active).length} Active
              </span>
            </div>

            <form onSubmit={handleCreateCoupon} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))", gap: "0.65rem", marginBottom: "1.25rem", background: "#FAFBFD", padding: "1rem", borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <input
                type="text"
                placeholder="Code (e.g. SAVE15)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.84rem", fontWeight: 700 }}
              />
              <select
                value={newVendorId}
                onChange={(e) => setNewVendorId(e.target.value)}
                style={{ padding: "0.55rem 0.65rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.82rem", fontWeight: 600 }}
              >
                <option value="all">All Stores (Platform)</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.store_name}</option>
                ))}
              </select>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                style={{ padding: "0.55rem 0.65rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.82rem", fontWeight: 600 }}
              >
                <option value="percent">% Off</option>
                <option value="fixed">CI$ Off</option>
              </select>
              <input
                type="number"
                min="1"
                step="0.5"
                placeholder="Discount Value"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.84rem" }}
              />
              <input
                type="number"
                min="0"
                placeholder="Min Order (CI$)"
                value={newMinOrder}
                onChange={(e) => setNewMinOrder(e.target.value)}
                style={{ padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "0.84rem" }}
              />
              <button
                type="submit"
                style={{
                  background: "#7C3AED",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.55rem 0.9rem",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.3rem"
                }}
              >
                <Plus size={15} /> Create Coupon
              </button>
            </form>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {coupons.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    padding: "0.75rem 1rem",
                    borderRadius: "12px",
                    background: c.active ? "#FAFBFD" : "#F1F5F9",
                    border: "1px solid #E2E8F0",
                    fontSize: "0.84rem"
                  }}
                >
                  <div>
                    <strong style={{ color: "#0F172A", fontFamily: "monospace", fontSize: "0.92rem" }}>{c.code}</strong>
                    <span style={{ color: "#64748B", marginLeft: "0.6rem", fontSize: "0.8rem" }}>
                      {c.discount_type === "percent" ? `${c.discount_value}% off` : `CI$${c.discount_value} off`}
                      {c.min_order > 0 ? ` • Min CI$${c.min_order}` : ""}
                      {" • "}
                      <strong style={{ color: "#7C3AED" }}>{c.vendor_name || "All Stores"}</strong>
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <button
                      type="button"
                      onClick={() => toggleCoupon(c.id)}
                      style={{
                        border: "none",
                        borderRadius: "8px",
                        padding: "0.35rem 0.75rem",
                        fontSize: "0.76rem",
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
                      style={{ border: "none", background: "transparent", color: "#EF4444", cursor: "pointer", padding: "0.25rem" }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: HERO SLIDER BANNERS */}
        {dashboardSection === "banners" && (
          <div style={{ background: "#FFFFFF", borderRadius: "18px", border: "1px solid rgba(15, 23, 42, 0.06)", padding: "1.5rem", boxShadow: "0 2px 10px rgba(15,23,42,0.03)" }}>
            <div style={{ marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", margin: 0 }}>
                <ImageIcon size={18} color="#0284C7" />
                <span>Homepage Hero Slider Banners</span>
                <span style={{ fontSize: "0.75rem", fontWeight: 800, padding: "0.2rem 0.65rem", borderRadius: "999px", background: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE" }}>
                  Fixed Size: 1440 × 440 px (16:5 Ratio)
                </span>
              </h3>
              <p style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "0.25rem" }}>
                Share exact dimension <strong>1440 × 440 px</strong> (or 2880 × 880 px HD, JPG/PNG/WebP) with designers/vendors so slides stay sharp without cropping.
              </p>
            </div>

            <form onSubmit={handleAddBannerUrl} style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1.25rem", background: "#FAFBFD", padding: "1rem", borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <input
                type="text"
                placeholder="Banner Title / Alt Text (optional)"
                value={newBannerAlt}
                onChange={(e) => setNewBannerAlt(e.target.value)}
                style={{ flex: "1 1 180px", padding: "0.55rem 0.75rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.84rem" }}
              />
              <input
                type="url"
                placeholder="Paste Banner Image URL (1440 × 440 px)"
                value={newBannerUrl}
                onChange={(e) => setNewBannerUrl(e.target.value)}
                style={{ flex: "2 1 240px", padding: "0.55rem 0.75rem", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "0.84rem" }}
              />
              <button
                type="submit"
                style={{ background: "#0284C7", color: "#FFFFFF", border: "none", borderRadius: "10px", padding: "0.55rem 1rem", fontSize: "0.82rem", fontWeight: 800, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
              >
                <Plus size={14} /> Add URL
              </button>
              <label
                style={{ background: "#0F172A", color: "#FFFFFF", borderRadius: "10px", padding: "0.55rem 1rem", fontSize: "0.82rem", fontWeight: 800, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
              >
                <Upload size={14} /> Upload Image
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleBannerFileUpload(e.target.files?.[0])} />
              </label>
            </form>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: "1rem" }}>
              {heroBanners.map((b, idx) => (
                <div key={b.id || idx} style={{ border: "1px solid #E2E8F0", borderRadius: "12px", overflow: "hidden", background: "#FAFBFD" }}>
                  <div style={{ position: "relative", aspectRatio: "1440 / 440", background: "#0F172A" }}>
                    <img src={b.src} alt={b.alt} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    <span style={{ position: "absolute", top: "8px", left: "8px", background: "rgba(15, 23, 42, 0.78)", color: "#FFFFFF", fontSize: "0.7rem", fontWeight: 800, padding: "0.2rem 0.5rem", borderRadius: "6px" }}>
                      Slide #{idx + 1}
                    </span>
                  </div>
                  <div style={{ padding: "0.6rem 0.8rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                    <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#334155", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {b.alt || `Banner Slide ${idx + 1}`}
                    </span>
                    <button type="button" onClick={() => deleteHeroBanner(b.id)} style={{ border: "none", background: "transparent", color: "#EF4444", cursor: "pointer", padding: "0.2rem", flexShrink: 0 }} title="Remove Slide">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
