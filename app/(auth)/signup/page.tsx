"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";

/* ================== Utils ================== */
const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isStrongPassword = (password: string): boolean =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev: any) => ({ ...prev, [e.target.name]: "" }));
  };

  const validate = () => {
    const newErrors: any = {};
    if (!isValidEmail(form.email)) newErrors.email = "Please enter a valid email";
    // if (!isStrongPassword(form.password)) newErrors.password = "Password is too weak";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({}); // Clear previous errors
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({ error: "Network error" }));

      if (!res.ok) {
        // Matches the 'error' key sent by your signup route
        throw new Error(data.error || "Signup failed");
      }

      // Successful signup
      router.push("/login"); 
    } catch (err: any) {
      setErrors({ server: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-slate-100"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Account</h1>
          <p className="text-slate-500 mt-2">Start your collaborative journey today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="name@example.com"
              className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border ${errors.email ? 'border-red-300' : 'border-slate-200'} focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none`}
              onChange={handleChange}
            />
            {errors.email && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.email}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Secure Password</label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border ${errors.password ? 'border-red-300' : 'border-slate-200'} focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none`}
              onChange={handleChange}
            />
            {errors.password ? (
               <p className="text-[10px] text-red-500 font-medium leading-tight p-1">{errors.password}</p>
            ) : (
               <p className="text-[10px] text-slate-400 p-1">Use 8+ characters with symbols & numbers</p>
            )}
          </div>

          {errors.server && <p className="text-xs font-medium text-red-500 text-center">{errors.server}</p>}

          <button
            disabled={loading}
            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-70"
          >
            {loading ? "Creating..." : "Create Free Account"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-8">
          Already have an account? <Link href="/login" className="text-emerald-600 font-bold hover:underline">Login here</Link>
        </p>
      </motion.div>
    </div>
  );
}