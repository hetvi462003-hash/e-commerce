import React, { useState } from "react";
import { useMarketplace } from "../../context/MarketplaceContext";
import { MessageSquare, Send, Tag, Mail, Store, User, Clock, ArrowLeft } from "lucide-react";

export default function InquiriesPage({ mode = "customer", setActiveTab }) {
  const {
    inquiries = [],
    replyToInquiry,
    activeVendor,
    customerPhoneSession,
    customerProfile,
    isCustomerLoggedIn,
    openAuthModal
  } = useMarketplace();

  const [replyTexts, setReplyTexts] = useState({});

  const filteredInquiries = inquiries.filter((inq) => {
    if (mode === "vendor") {
      return inq.vendor_id === activeVendor?.id;
    }
    const activeContact = customerPhoneSession || customerProfile?.email || customerProfile?.phone || customerProfile?.name;
    if (!activeContact) return true; // show session inquiries
    return (
      inq.buyer_contact === activeContact ||
      inq.buyer_name === customerProfile?.name ||
      !inq.buyer_contact
    );
  });

  const handleSendReply = (e, inquiryId) => {
    e.preventDefault();
    const txt = replyTexts[inquiryId];
    if (!txt || !txt.trim()) return;
    replyToInquiry(inquiryId, mode === "vendor" ? "vendor" : "customer", txt);
    setReplyTexts((prev) => ({ ...prev, [inquiryId]: "" }));
  };

  return (
    <div style={{ background: "#F8FAFC", minHeight: "82vh", padding: "2.5rem 0 5rem" }}>
      <div className="container" style={{ maxWidth: "1000px" }}>
        {mode === "customer" && setActiveTab && (
          <button
            onClick={() => setActiveTab("home")}
            style={{
              background: "none",
              border: "none",
              color: "#64748B",
              fontWeight: 700,
              fontSize: "0.85rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              cursor: "pointer",
              marginBottom: "1rem"
            }}
          >
            <ArrowLeft size={15} /> Back to Marketplace
          </button>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "1.75rem" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#00A896", fontSize: "0.8rem", fontWeight: 800, textTransform: "uppercase" }}>
              <MessageSquare size={15} /> {mode === "vendor" ? "Merchant Inquiry & Offer Inbox" : "Buyer Messages & Price Offers"}
            </div>
            <h1 style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0F172A", margin: "0.2rem 0" }}>
              {mode === "vendor" ? `Inquiries for ${activeVendor?.store_name || "Your Store"}` : "My Seller Conversations"}
            </h1>
            <p style={{ color: "#64748B", fontSize: "0.9rem", margin: 0 }}>
              {mode === "vendor"
                ? "Reply directly inside the platform. Buyers also receive email alerts for offline replies."
                : "Ask questions about products or send price offers directly to local island sellers."}
            </p>
          </div>

          {mode === "customer" && !isCustomerLoggedIn && (
            <button
              onClick={() => openAuthModal && openAuthModal("customer")}
              style={{
                background: "#0F172A",
                color: "#FFFFFF",
                padding: "0.6rem 1.15rem",
                borderRadius: "10px",
                fontWeight: 700,
                fontSize: "0.84rem",
                cursor: "pointer"
              }}
            >
              Sign In to Sync All Messages
            </button>
          )}
        </div>

        {filteredInquiries.length === 0 ? (
          <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: "18px", padding: "4rem 2rem", textAlign: "center" }}>
            <MessageSquare size={44} color="#CBD5E1" style={{ marginBottom: "1rem" }} />
            <h3 style={{ color: "#1E293B", fontSize: "1.2rem", marginBottom: "0.4rem" }}>No Messages Yet</h3>
            <p style={{ color: "#64748B", fontSize: "0.9rem", maxWidth: "440px", margin: "0 auto" }}>
              {mode === "vendor"
                ? "When shoppers click 'Message Seller / Make an Offer' on your products, conversations appear here and trigger email notifications."
                : "Open any product and click 'Message Seller / Make an Offer' to chat directly with the store owner."}
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {filteredInquiries.map((inq) => (
              <div
                key={inq.id}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: "18px",
                  overflow: "hidden",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.03)"
                }}
              >
                {/* Thread Header */}
                <div style={{ background: "#F8FAFC", padding: "1rem 1.35rem", borderBottom: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "1rem", color: "#0F172A" }}>
                      {inq.product_title}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#64748B", display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap", marginTop: "0.2rem" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                        <Store size={13} color="#00A896" /> {inq.vendor_name}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                        <User size={13} color="#3B82F6" /> {inq.buyer_name}
                      </span>
                      {inq.email_notified && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", color: "#059669", fontWeight: 600 }}>
                          <Mail size={13} /> Email Alert Dispatched
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {inq.offer_price && (
                      <span style={{ background: "#FFF7ED", color: "#EA580C", border: "1px solid #FED7AA", padding: "0.25rem 0.7rem", borderRadius: "999px", fontSize: "0.78rem", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <Tag size={12} /> Offer: CI${Number(inq.offer_price).toFixed(2)}
                      </span>
                    )}
                    <span style={{
                      background: inq.status === "replied" ? "#DCFCE7" : "#E0F2FE",
                      color: inq.status === "replied" ? "#166534" : "#0369A1",
                      padding: "0.25rem 0.65rem",
                      borderRadius: "999px",
                      fontSize: "0.74rem",
                      fontWeight: 800,
                      textTransform: "uppercase"
                    }}>
                      {inq.status === "replied" ? "Replied" : "Awaiting Reply"}
                    </span>
                  </div>
                </div>

                {/* Chat Messages */}
                <div style={{ padding: "1.25rem 1.35rem", display: "flex", flexDirection: "column", gap: "0.75rem", maxHeight: "280px", overflowY: "auto" }}>
                  {(inq.messages || []).map((m) => {
                    const isMe = (mode === "vendor" && m.sender === "vendor") || (mode === "customer" && m.sender === "customer");
                    return (
                      <div
                        key={m.id}
                        style={{
                          alignSelf: isMe ? "flex-end" : "flex-start",
                          maxWidth: "82%",
                          background: isMe ? "#0F172A" : "#F1F5F9",
                          color: isMe ? "#FFFFFF" : "#0F172A",
                          padding: "0.75rem 1rem",
                          borderRadius: "14px",
                          fontSize: "0.86rem"
                        }}
                      >
                        <div style={{ fontSize: "0.7rem", opacity: 0.75, fontWeight: 700, marginBottom: "0.2rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <span>{m.sender_name}</span>
                          <span>•</span>
                          <Clock size={10} />
                          <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <div style={{ lineHeight: 1.45 }}>{m.text}</div>
                        {m.offer_price && (
                          <div style={{ marginTop: "0.35rem", fontSize: "0.78rem", fontWeight: 800, color: isMe ? "#FBBF24" : "#EA580C" }}>
                            Proposed Offer Price: CI${Number(m.offer_price).toFixed(2)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Reply Input */}
                <form
                  onSubmit={(e) => handleSendReply(e, inq.id)}
                  style={{ padding: "0.85rem 1.35rem", borderTop: "1px solid #E2E8F0", background: "#FFFFFF", display: "flex", gap: "0.65rem" }}
                >
                  <input
                    type="text"
                    placeholder={mode === "vendor" ? "Write your reply or counter-offer to buyer..." : "Send follow-up message..."}
                    value={replyTexts[inq.id] || ""}
                    onChange={(e) => setReplyTexts((prev) => ({ ...prev, [inq.id]: e.target.value }))}
                    style={{
                      flex: 1,
                      padding: "0.6rem 0.9rem",
                      borderRadius: "10px",
                      border: "1px solid #CBD5E1",
                      fontSize: "0.86rem"
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      background: "#00A896",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: "10px",
                      padding: "0.6rem 1.15rem",
                      fontWeight: 700,
                      fontSize: "0.84rem",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      cursor: "pointer"
                    }}
                  >
                    <Send size={14} /> Send
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
