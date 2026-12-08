import { BadgeCheck } from "lucide-react";

/** True when admin verified the job, or the job was posted by admin. */
export const isJobVerified = (job) => Boolean(job?.isVerified || job?.isAdminJob);

/**
 * "Verified" badge shown on jobs checked by the TechPath team.
 * Green. variant: "light" (on white cards) | "dark" (solid, on the blue hero)
 */
export default function VerifiedJobBadge({ variant = "light", size = "sm", style }) {
  const dark = variant === "dark";
  const big = size === "md";
  return (
    <span
      title="Verified by TechPath"
      aria-label="Verified by TechPath"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: big ? "4px 10px" : "2px 8px",
        borderRadius: 999,
        fontSize: big ? 12.5 : 11,
        fontWeight: 700,
        lineHeight: 1.4,
        whiteSpace: "nowrap",
        background: dark ? "#16a34a" : "#ecfdf5",
        color: dark ? "#ffffff" : "#047857",
        border: `1px solid ${dark ? "#22c55e" : "#a7f3d0"}`,
        boxShadow: dark ? "0 2px 8px rgba(22,163,74,0.35)" : "none",
        ...style,
      }}
    >
      <BadgeCheck size={big ? 15 : 13} />
      Verified
    </span>
  );
}
