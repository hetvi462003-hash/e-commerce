import React, { useState } from "react";
import { useMarketplace } from "../../context/MarketplaceContext";
import {
  Package,
  Clock,
  DollarSign,
  CheckCircle2,
  Search,
  Filter,
  MessageSquare,
  ExternalLink,
  Store,
  Truck,
  User,
  Phone,
  ShieldCheck,
  Calendar,
  Printer,
  Sparkles,
  MapPin,
  CreditCard,
  AlertCircle
} from "lucide-react";
import PrintReceiptModal from "../../components/PrintReceiptModal";

export default function AdminOrders() {
  const {
    orders,
    vendors,
    formatPrice,
    updateOrderStatus,
    ORDER_STATUSES = [
      "New",
      "Contacted",
      "Confirmed",
      "Awaiting Payment",
      "Processing",
      "Ready for Collection",
      "Out for Delivery",
      "Completed",
      "Cancelled"
    ],
    PAYMENT_STATUSES = [
      "Pending",
      "Partially Paid",
      "Paid",
      "Refunded"
    ],
    PAYMENT_METHODS = [
      "Cash on Collection",
      "Cash on Delivery",
      "Local Bank Transfer",
      "Other"
    ],
    toWhatsAppWaMeNumber
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState("all");
  const [vendorFilter, setVendorFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPrintOrder, setSelectedPrintOrder] = useState(null);

  const cleanDigits = (str) => (str || "").replace(/\D/g, "");

  const normalizeStatus = (status) => {
    if (!status || status === "Pending") return "New";
    if (status === "Packing") return "Processing";
    if (status === "Ready for Pickup") return "Ready for Collection";
    return status;
  };

  const formatOrderDate = (ord) => {
    const rawDate = ord.createdAt || ord.created_at || ord.date || ord.timestamp;
    if (!rawDate) return "Today";
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const normalizedOrders = orders.map((o) => ({
    ...o,
    status: normalizeStatus(o.status),
    payment_status: o.payment_status || "Pending",
    items: o.items || []
  }));

  // KPI Calculations
  const totalOrdersCount = normalizedOrders.length;
  const actionRequiredCount = normalizedOrders.filter((o) =>
    ["New", "Contacted", "Confirmed", "Processing"].includes(o.status)
  ).length;
  const completedCount = normalizedOrders.filter((o) => o.status === "Completed").length;
  const totalGrossVolume = normalizedOrders.reduce((acc, o) => acc + (o.total_amount || 0), 0);
  const totalCommissions = normalizedOrders.reduce(
    (acc, o) => acc + (o.commission_amount || (o.total_amount || 0) * 0.1),
    0
  );

  // Filter Logic
  const filteredOrders = normalizedOrders.filter((o) => {
    // 1. Tab filter
    if (activeTab === "new" && o.status !== "New") return false;
    if (
      activeTab === "in_progress" &&
      !["Processing", "Contacted", "Confirmed", "Ready for Collection", "Out for Delivery"].includes(o.status)
    )
      return false;
    if (activeTab === "completed" && o.status !== "Completed") return false;
    if (activeTab === "cancelled" && o.status !== "Cancelled") return false;

    // 2. Vendor filter
    if (vendorFilter !== "all" && o.vendor_id !== vendorFilter && o.vendor_name !== vendorFilter)
      return false;

    // 3. Payment status filter
    if (paymentFilter !== "all" && (o.payment_status || "Pending") !== paymentFilter)
      return false;

    // 4. Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchId = (o.id || o.order_id || "").toLowerCase().includes(q);
      const matchCust = (o.customer_name || "").toLowerCase().includes(q);
      const matchPhone = (o.customer_phone || "").includes(q);
      const matchVendor = (o.vendor_name || "").toLowerCase().includes(q);
      return matchId || matchCust || matchPhone || matchVendor;
    }

    return true;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "New":
        return { bg: "#EFF6FF", color: "#1D4ED8", border: "#BFDBFE" };
      case "Contacted":
      case "Confirmed":
        return { bg: "#FEF3C7", color: "#B45309", border: "#FDE68A" };
      case "Processing":
        return { bg: "#F3E8FF", color: "#7E22CE", border: "#E9D5FF" };
      case "Ready for Collection":
        return { bg: "#ECFDF5", color: "#047857", border: "#A7F3D0" };
      case "Out for Delivery":
        return { bg: "#EFF6FF", color: "#1D4ED8", border: "#BFDBFE" };
      case "Completed":
        return { bg: "#DCFCE7", color: "#15803D", border: "#86EFAC" };
      case "Cancelled":
        return { bg: "#FEE2E2", color: "#B91C1C", border: "#FECACA" };
      default:
        return { bg: "#F1F5F9", color: "#475569", border: "#E2E8F0" };
    }
  };

  return (
    <div style={{ background: "#FAFBFD", minHeight: "100vh", color: "#0F172A", paddingBottom: "4rem" }}>
      <div className="container" style={{ maxWidth: "1200px", padding: "2rem 1.25rem" }}>

      {/* Printable Slip Modal */}
      {selectedPrintOrder && (
        <PrintReceiptModal
          order={selectedPrintOrder}
          onClose={() => setSelectedPrintOrder(null)}
        />
      )}

      {/* 1. CLEAN PAGE HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0F172A", margin: 0, letterSpacing: "-0.02em" }}>
            Marketplace Orders
          </h1>
          <p style={{ color: "#64748B", fontSize: "0.88rem", margin: "0.25rem 0 0" }}>
            Track customer WhatsApp orders across all stores, update status, or print order slips.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", padding: "0.55rem 0.95rem", borderRadius: "12px", fontSize: "0.82rem", color: "#475569", fontWeight: 700 }}>
            Total Orders: <strong style={{ color: "#0F172A" }}>{totalOrdersCount}</strong>
          </div>
          <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", padding: "0.55rem 0.95rem", borderRadius: "12px", fontSize: "0.82rem", color: "#B45309", fontWeight: 700 }}>
            Active: <strong>{actionRequiredCount}</strong>
          </div>
          <div style={{ background: "#ECFDF5", border: "1px solid #A7F3D0", padding: "0.55rem 0.95rem", borderRadius: "12px", fontSize: "0.82rem", color: "#047857", fontWeight: 700 }}>
            Volume: <strong>{formatPrice(totalGrossVolume)}</strong>
          </div>
        </div>
      </div>

      {/* 2. FILTER BAR */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "16px",
          border: "1px solid rgba(15, 23, 42, 0.06)",
          padding: "1rem 1.15rem",
          marginBottom: "1.25rem",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.85rem",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
        }}
      >
        {/* Workflow Segmented Tabs */}
        <div
          style={{
            display: "inline-flex",
            background: "#F1F5F9",
            padding: "4px",
            borderRadius: "12px",
            gap: "4px",
            flexWrap: "wrap"
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            style={{
              background: activeTab === "all" ? "#FFFFFF" : "transparent",
              color: activeTab === "all" ? "#0F172A" : "#64748B",
              fontWeight: activeTab === "all" ? 800 : 600,
              padding: "0.5rem 0.95rem",
              borderRadius: "9px",
              border: "none",
              cursor: "pointer",
              fontSize: "0.84rem",
              boxShadow: activeTab === "all" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s"
            }}
          >
            All Orders ({totalOrdersCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("new")}
            style={{
              background: activeTab === "new" ? "#FFFFFF" : "transparent",
              color: activeTab === "new" ? "#1D4ED8" : "#64748B",
              fontWeight: activeTab === "new" ? 800 : 600,
              padding: "0.5rem 0.95rem",
              borderRadius: "9px",
              border: "none",
              cursor: "pointer",
              fontSize: "0.84rem",
              boxShadow: activeTab === "new" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s"
            }}
          >
            New ({normalizedOrders.filter((o) => o.status === "New").length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("in_progress")}
            style={{
              background: activeTab === "in_progress" ? "#FFFFFF" : "transparent",
              color: activeTab === "in_progress" ? "#7E22CE" : "#64748B",
              fontWeight: activeTab === "in_progress" ? 800 : 600,
              padding: "0.5rem 0.95rem",
              borderRadius: "9px",
              border: "none",
              cursor: "pointer",
              fontSize: "0.84rem",
              boxShadow: activeTab === "in_progress" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s"
            }}
          >
            In-Progress ({normalizedOrders.filter((o) => ["Processing", "Contacted", "Confirmed", "Ready for Collection", "Out for Delivery"].includes(o.status)).length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("completed")}
            style={{
              background: activeTab === "completed" ? "#FFFFFF" : "transparent",
              color: activeTab === "completed" ? "#15803D" : "#64748B",
              fontWeight: activeTab === "completed" ? 800 : 600,
              padding: "0.5rem 0.95rem",
              borderRadius: "9px",
              border: "none",
              cursor: "pointer",
              fontSize: "0.84rem",
              boxShadow: activeTab === "completed" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s"
            }}
          >
            Completed ({completedCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("cancelled")}
            style={{
              background: activeTab === "cancelled" ? "#FFFFFF" : "transparent",
              color: activeTab === "cancelled" ? "#B91C1C" : "#64748B",
              fontWeight: activeTab === "cancelled" ? 800 : 600,
              padding: "0.5rem 0.95rem",
              borderRadius: "9px",
              border: "none",
              cursor: "pointer",
              fontSize: "0.84rem",
              boxShadow: activeTab === "cancelled" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.2s"
            }}
          >
            Cancelled ({normalizedOrders.filter((o) => o.status === "Cancelled").length})
          </button>
        </div>

        {/* Dropdown Filters & Search */}
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>

          {/* Vendor Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#64748B" }}>Store:</span>
            <select
              value={vendorFilter}
              onChange={(e) => setVendorFilter(e.target.value)}
              style={{
                padding: "0.5rem 0.85rem",
                borderRadius: "10px",
                border: "1.5px solid #CBD5E1",
                fontSize: "0.84rem",
                fontWeight: 600,
                outline: "none",
                background: "#F8FAFC",
                color: "#0F172A",
                cursor: "pointer"
              }}
            >
              <option value="all">All Island Stores</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.store_name} ({v.district})
                </option>
              ))}
            </select>
          </div>

          {/* Payment Status Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#64748B" }}>Payment:</span>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              style={{
                padding: "0.5rem 0.85rem",
                borderRadius: "10px",
                border: "1.5px solid #CBD5E1",
                fontSize: "0.84rem",
                fontWeight: 600,
                outline: "none",
                background: "#F8FAFC",
                color: "#0F172A",
                cursor: "pointer"
              }}
            >
              <option value="all">All Payments</option>
              {PAYMENT_STATUSES.map((pst) => (
                <option key={pst} value={pst}>
                  {pst}
                </option>
              ))}
            </select>
          </div>

          {/* Search Input */}
          <div style={{ position: "relative", minWidth: "250px" }}>
            <Search
              size={16}
              color="#94A3B8"
              style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type="text"
              placeholder="Search Order #, Customer, Store..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                paddingLeft: "40px",
                paddingRight: "14px",
                paddingTop: "0.5rem",
                paddingBottom: "0.5rem",
                borderRadius: "10px",
                border: "1.5px solid #CBD5E1",
                fontSize: "0.86rem",
                width: "100%",
                outline: "none",
                background: "#F8FAFC"
              }}
            />
          </div>

        </div>

      </div>

      {/* 4. SPACIOUS ENTERPRISE DATA TABLE */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          border: "1.5px solid #E2E8F0",
          boxShadow: "0 6px 20px rgba(0,0,0,0.04)",
          overflow: "hidden"
        }}
      >
        {filteredOrders.length === 0 ? (
          <div style={{ padding: "4rem 2rem", textAlign: "center", color: "#64748B" }}>
            <Package size={48} color="#CBD5E1" style={{ display: "block", margin: "0 auto 0.75rem auto" }} />
            <h3 style={{ color: "#0F172A", fontWeight: 800, marginBottom: "0.25rem", fontSize: "1.15rem" }}>
              No Orders Found
            </h3>
            <p style={{ fontSize: "0.88rem" }}>
              No marketplace transactions match the selected filters or search query.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem", textAlign: "left" }}>
              <thead>
                <tr
                  style={{
                    background: "#F8FAFC",
                    borderBottom: "1.5px solid #E2E8F0",
                    color: "#475569",
                    fontWeight: 800,
                    fontSize: "0.76rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em"
                  }}
                >
                  <th style={{ padding: "0.95rem 1.15rem" }}>Order ID</th>
                  <th style={{ padding: "0.95rem 1.15rem" }}>Store</th>
                  <th style={{ padding: "0.95rem 1.15rem" }}>Customer</th>
                  <th style={{ padding: "0.95rem 1.15rem" }}>Amount</th>
                  <th style={{ padding: "0.95rem 1.15rem" }}>Status</th>
                  <th style={{ padding: "0.95rem 1.15rem", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((ord) => {
                  const statusColors = getStatusColor(ord.status);
                  const custDigits = toWhatsAppWaMeNumber ? toWhatsAppWaMeNumber(ord.customer_phone) : cleanDigits(ord.customer_phone);

                  const directWhatsAppUrl = `https://wa.me/${custDigits}?text=${encodeURIComponent(
                    `Hello ${ord.customer_name}! This is Cayman Marketplace Platform Admin regarding your Order #${ord.id || ord.order_id}.`
                  )}`;

                  return (
                    <tr
                      key={ord.id || ord.order_id}
                      style={{
                        borderBottom: "1px solid #F1F5F9",
                        transition: "background 0.15s ease"
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >

                      {/* 1. Order ID & Date */}
                      <td style={{ padding: "1rem 1.15rem", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                        <div style={{ fontFamily: "monospace", fontWeight: 800, fontSize: "0.88rem", color: "#0F172A" }}>
                          #{ord.id || ord.order_id}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "#64748B", marginTop: "3px" }}>
                          {formatOrderDate(ord)}
                        </div>
                      </td>

                      {/* 2. Store */}
                      <td style={{ padding: "1rem 1.15rem", verticalAlign: "middle" }}>
                        <div style={{ fontWeight: 700, color: "#0F172A", fontSize: "0.88rem" }}>
                          {ord.vendor_name || "Cayman Merchant"}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#64748B", marginTop: "2px" }}>
                          {ord.items?.length || 1} {(ord.items?.length || 1) === 1 ? "item" : "items"}
                        </div>
                      </td>

                      {/* 3. Customer Details */}
                      <td style={{ padding: "1rem 1.15rem", verticalAlign: "middle" }}>
                        <div style={{ fontWeight: 700, color: "#0F172A", fontSize: "0.88rem" }}>
                          {ord.customer_name}
                        </div>
                        <div style={{ fontSize: "0.76rem", color: "#64748B", marginTop: "2px" }}>
                          {ord.customer_phone}
                        </div>
                        {ord.special_notes && (
                          <div style={{ fontSize: "0.74rem", color: "#92400E", marginTop: "4px", maxWidth: "220px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={ord.special_notes}>
                            Note: {ord.special_notes}
                          </div>
                        )}
                      </td>

                      {/* 4. Order Amount */}
                      <td style={{ padding: "1rem 1.15rem", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                        <div style={{ fontWeight: 800, color: "#0F172A", fontSize: "0.95rem" }}>
                          {formatPrice(ord.total_amount)}
                        </div>
                        {ord.coupon_code && (
                          <div style={{ fontSize: "0.72rem", color: "#7C3AED", fontWeight: 700, marginTop: "2px" }}>
                            Promo: {ord.coupon_code}
                          </div>
                        )}
                      </td>

                      {/* 5. Order Status */}
                      <td style={{ padding: "1rem 1.15rem", verticalAlign: "middle" }}>
                        <select
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord.id || ord.order_id, e.target.value)}
                          style={{
                            background: statusColors.bg,
                            color: statusColors.color,
                            border: `1px solid ${statusColors.border}`,
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            padding: "0.38rem 0.65rem",
                            borderRadius: "8px",
                            cursor: "pointer",
                            outline: "none",
                            minWidth: "135px"
                          }}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 6. Actions */}
                      <td style={{ padding: "1rem 1.15rem", verticalAlign: "middle", textAlign: "right", whiteSpace: "nowrap" }}>
                        <div style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center" }}>
                          <a
                            href={directWhatsAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              background: "#16A34A",
                              color: "#FFFFFF",
                              textDecoration: "none",
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              padding: "0.42rem 0.72rem",
                              borderRadius: "8px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.3rem"
                            }}
                            title="Chat with Customer on WhatsApp"
                          >
                            <MessageSquare size={13} />
                            <span>WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => setSelectedPrintOrder(ord)}
                            style={{
                              background: "#F8FAFC",
                              border: "1px solid #CBD5E1",
                              color: "#334155",
                              padding: "0.42rem 0.65rem",
                              borderRadius: "8px",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.25rem",
                              fontSize: "0.76rem",
                              fontWeight: 700
                            }}
                            title="View / Print Order Slip"
                          >
                            <Printer size={13} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      </div>
    </div>
  );
}
