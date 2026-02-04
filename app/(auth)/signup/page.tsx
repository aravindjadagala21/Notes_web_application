"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { useRouter } from "next/navigation";

interface SignupForm {
  username: string;
  email: string;
  password: string;
}

/* ================== Utils ================== */
const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isStrongPassword = (password: string): boolean =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
    password
  );

/* ================== Component ================== */
export default function SignupPage() {
  const router = useRouter();

  const [form, setForm] = useState<SignupForm>({
    username: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<Partial<SignupForm>>({});
  const [serverError, setServerError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  /* ================== Handlers ================== */
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError("");
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<SignupForm> = {};

    if (form.username.trim().length < 6) {
      newErrors.username = "Username must be at least 6 characters";
    }

    if (!isValidEmail(form.email)) {
      newErrors.email = "Invalid email address";
    }

    if (!isStrongPassword(form.password)) {
      newErrors.password =
        "Password must be 8+ chars with uppercase, lowercase, number & symbol";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      /* ---------- Signup ---------- */
      const signupRes = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const signupData = await signupRes.json();

      if (!signupRes.ok) {
        throw new Error(signupData.error || "Signup failed");
      }

      /* ---------- Auto Login ---------- */
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailOrUsername: form.email,
          password: form.password,
        }),
        credentials: "include",
      });

      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        throw new Error(loginData.message || "Login failed");
      }

      router.push("/profile");
    } catch {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ================== UI ================== */
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-[91vh] flex items-center justify-center bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 px-4"
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 md:px-10">
        <h1 className="text-3xl font-bold text-center text-gray-800">
          Create Account
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Join Ticbook and start booking
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Username"
            className="input"
          />
          {errors.username && (
            <p className="error-text">{errors.username}</p>
          )}

          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            type="email"
            placeholder="Email"
            className="input"
          />
          {errors.email && <p className="error-text">{errors.email}</p>}

          <input
            name="password"
            value={form.password}
            onChange={handleChange}
            type="password"
            placeholder="Password"
            className="input"
          />
          {errors.password && (
            <p className="error-text">{errors.password}</p>
          )}

          <button
            disabled={loading}
            className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>

          {serverError && (
            <p className="text-sm text-red-600 text-center">{serverError}</p>
          )}
        </form>

        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-gray-300" />
          <span className="text-sm text-gray-500">OR</span>
          <div className="flex-1 h-px bg-gray-300" />
        </div>

        <div className="space-y-3">
          <button className="social-btn">
            <FcGoogle className="text-2xl" />
            Sign up with Google
          </button>

          <button className="social-btn">
            <FaFacebook className="text-2xl text-blue-600" />
            Sign up with Facebook
          </button>
        </div>
      </div>
    </motion.div>
  );
}
