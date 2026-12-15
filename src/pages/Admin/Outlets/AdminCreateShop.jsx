import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Building2 } from "lucide-react";
import CompanyForm from "@/components/Employer/CompanyForm";

/** Admin: add a shop (always verified) or edit an admin-created shop. */
const AdminCreateShop = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [shop] = useState(location.state?.shop || null);
  const isEdit = Boolean(shop);

  return (
    <div style={{ background: "#f1f5f9", minHeight: "100vh", padding: "16px 12px 40px", fontFamily: "'DM Sans',sans-serif" }}>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        style={{ maxWidth: 1200, margin: "0 auto" }}
      >
        <div style={{ marginBottom: 20 }}>
          <button
            type="button"
            onClick={() => navigate("/admin/shops")}
            style={{ fontSize: 12, fontWeight: 600, color: "#64748b", background: "none", border: "none", cursor: "pointer", padding: 0, marginBottom: 6 }}
          >
            ← Back to shops
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#a855f7,#c084fc)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Building2 size={17} color="#fff" />
            </div>
            <h1 style={{ fontSize: "clamp(20px,3vw,26px)", fontWeight: 800, color: "#0f172a", margin: 0 }}>
              {isEdit ? "Edit admin shop" : "Add shop"}
            </h1>
          </div>
          <p style={{ fontSize: 12, color: "#64748b", margin: "6px 0 0" }}>
            Shops added by admin are shown as verified automatically.
          </p>
        </div>
        <div style={{ background: "#fff", border: "1.5px solid #e8edf5", borderRadius: 18, overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,.04)" }}>
          <div style={{ height: 3, background: "linear-gradient(90deg,#a855f7,#c084fc,#e879f9)" }} />
          <div style={{ padding: "28px 28px 32px" }}>
            <CompanyForm company={shop} mode="admin" />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminCreateShop;
