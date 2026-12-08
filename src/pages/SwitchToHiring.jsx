import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { Briefcase } from "lucide-react";
import { api } from "@/services/authService";
import { useAuth } from "@/hooks/useAuth";
import { setEmployer } from "@/redux/slices/employer";
import { getApiErrorMessage } from "@/utils/apiError";
import { setAfterLoginPath, clearAfterLoginPath } from "@/utils/afterLogin";
import FullPageLoader from "@/components/FullPageLoader";
import TechpathBrand, { BRAND_SIZES } from "@/components/TechpathBrand";

const inputClass =
  "mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm outline-none";

// Only allow in-app employer destinations from ?next=
const safeNext = (next) =>
  next && next.startsWith("/employer/") ? next : "/employer/create_job";

/**
 * One account for the whole platform: a logged-in user switches into the hiring dashboard.
 * First time only, we ask for a name/shop, phone and city to create their hiring profile.
 */
export default function SwitchToHiring() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));

  const [phase, setPhase] = useState("checking"); // checking | form | link | blocked
  const [form, setForm] = useState({ name: "", phone: "", location: "" });
  const [errors, setErrors] = useState({});
  const [blockedMessage, setBlockedMessage] = useState("");
  const [employerPassword, setEmployerPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const started = useRef(false);

  const enterDashboard = (employerCred, message) => {
    dispatch(setEmployer(employerCred));
    toast.success(message);
    navigate(next, { replace: true });
  };

  const callSwitch = async (details) => {
    const { data } = await api.post("/employer/switch", details || {});
    return data;
  };

  useEffect(() => {
    if (loading || started.current) return;

    if (!user) {
      // Come back here after login / sign-up
      setAfterLoginPath(`/switch-to-hiring${next !== "/employer/create_job" ? `?next=${encodeURIComponent(next)}` : ""}`);
      toast.info("Log in or sign up to post a job");
      navigate("/login", { replace: true });
      return;
    }

    started.current = true;
    clearAfterLoginPath();
    (async () => {
      try {
        const data = await callSwitch();
        if (data?.needsProfile) {
          setForm({
            name: data.prefill?.name || "",
            phone: data.prefill?.phone || "",
            location: data.prefill?.location || "",
          });
          setPhase("form");
          return;
        }
        if (data?.employerCred) enterDashboard(data.employerCred, "Switched to hiring");
      } catch (err) {
        if (err?.response?.status === 409) {
          setBlockedMessage(getApiErrorMessage(err, "A hiring account already exists for this email."));
          setPhase(err.response.data?.code === "NEEDS_EMPLOYER_PASSWORD" ? "link" : "blocked");
          return;
        }
        toast.error(getApiErrorMessage(err, "Could not switch to hiring"));
        navigate("/", { replace: true });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user]);

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your name or shop name";
    if (!/^\+?[0-9]{7,15}$/.test(form.phone.replace(/[\s-]/g, ""))) e.phone = "Enter a valid phone number";
    if (!form.location.trim()) e.location = "Enter your city";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const data = await callSwitch({
        name: form.name.trim(),
        phone: form.phone.replace(/[\s-]/g, ""),
        location: form.location.trim(),
      });
      if (data?.employerCred) enterDashboard(data.employerCred, "You're all set — post your first job!");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not create hiring profile"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLink = async (e) => {
    e.preventDefault();
    if (submitting || !employerPassword) return;
    setSubmitting(true);
    try {
      const data = await callSwitch({ employerPassword });
      if (data?.employerCred) enterDashboard(data.employerCred, "Hiring account linked");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not link hiring account"));
    } finally {
      setSubmitting(false);
    }
  };

  if (phase === "checking") return <FullPageLoader />;

  const set = (key) => (ev) => setForm((f) => ({ ...f, [key]: ev.target.value }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8">
        <Link to="/" aria-label="Go to homepage" className="block mb-6">
          <TechpathBrand {...BRAND_SIZES.page} />
        </Link>

        {phase === "blocked" ? (
          <>
            <h2 className="text-2xl font-semibold mb-2">Can't switch to hiring</h2>
            <p className="text-gray-600 text-sm mb-6">{blockedMessage}</p>
            <Link to="/" className="block text-center text-sm text-gray-500 mt-4 hover:underline">
              Back to home
            </Link>
          </>
        ) : phase === "link" ? (
          <>
            <h2 className="text-2xl font-semibold mb-2">Link your hiring account</h2>
            <p className="text-gray-600 text-sm mb-6">
              You already have a hiring account for <span className="font-medium text-gray-700">{user?.email}</span>.
              Enter the password you used for it — you only need to do this once.
            </p>
            <form onSubmit={handleLink} noValidate>
              <label htmlFor="sh-emp-pass" className="block text-sm font-medium text-gray-700">
                Old employer password
              </label>
              <input
                id="sh-emp-pass"
                type="password"
                className={inputClass}
                value={employerPassword}
                onChange={(e) => setEmployerPassword(e.target.value)}
                autoFocus
              />
              <button
                type="submit"
                disabled={submitting || !employerPassword}
                className="w-full mt-6 py-2.5 px-4 bg-primary text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? "Linking…" : "Link and continue"}
              </button>
              <Link to="/" className="block text-center text-sm text-gray-500 mt-4 hover:underline">
                Cancel
              </Link>
            </form>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-1">
              <Briefcase size={20} className="text-primary" />
              <h2 className="text-2xl font-semibold">Start hiring</h2>
            </div>
            <p className="text-gray-500 text-sm mb-6">
              One quick step to set up hiring on your account
              {user?.email ? <> (<span className="font-medium text-gray-700">{user.email}</span>)</> : null}.
              Candidates will use these details to reach you.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-4">
                <label htmlFor="sh-name" className="block text-sm font-medium text-gray-700">
                  Your name or shop name
                </label>
                <input id="sh-name" className={inputClass} value={form.name} onChange={set("name")} />
                {errors.name && <p className="text-red-500 text-[13px] mt-1">{errors.name}</p>}
              </div>

              <div className="mb-4">
                <label htmlFor="sh-phone" className="block text-sm font-medium text-gray-700">
                  Phone number
                </label>
                <input
                  id="sh-phone"
                  type="tel"
                  inputMode="tel"
                  className={inputClass}
                  placeholder="e.g. +919876543210"
                  value={form.phone}
                  onChange={set("phone")}
                />
                {errors.phone && <p className="text-red-500 text-[13px] mt-1">{errors.phone}</p>}
              </div>

              <div className="mb-6">
                <label htmlFor="sh-location" className="block text-sm font-medium text-gray-700">
                  City
                </label>
                <input
                  id="sh-location"
                  className={inputClass}
                  placeholder="e.g. Kochi, Kerala, India"
                  value={form.location}
                  onChange={set("location")}
                />
                {errors.location && <p className="text-red-500 text-[13px] mt-1">{errors.location}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-primary text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? "Setting up…" : "Continue to Post a Job"}
              </button>
              <Link to="/" className="block text-center text-sm text-gray-500 mt-4 hover:underline">
                Cancel
              </Link>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
