"use client";

import { motion } from "framer-motion";
import { useState, ChangeEvent, FormEvent } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import { useRouter } from "next/navigation";

interface LoginForm {
  emailOrUsername: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState<LoginForm>({
    emailOrUsername: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.emailOrUsername || !form.password) {
      setError("Both fields are required");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid credentials");
        return;
      }  
    // await signIn("credentials", {
    //   redirect: true,
    //   emailOrUsername: form.emailOrUsername,
    //   password: form.password,
    //   callbackUrl: "/profile",
    // });

      router.push("/profile");
    } catch (err) {
       if (err instanceof Error) {
    console.error(err.message);
  }
      setError("Something went wrong. Please try again.",);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-[91vh] flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 px-4"
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-4 md:px-10">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Welcome Back
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Login to your Ticbook account
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            name="emailOrUsername"
            value={form.emailOrUsername}
            onChange={handleChange}
            type="text"
            placeholder="Username or Email"
            className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none"
          />

          <input
            name="password"
            value={form.password}
            onChange={handleChange}
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none"
          />

          {error && (
            <p className="text-sm text-red-600 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-gray-300" />
          <span className="text-sm text-gray-500">OR</span>
          <div className="flex-1 h-px bg-gray-300" />
        </div>

        <div className="space-y-3">
          <button className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border hover:bg-gray-100 transition">
            <FcGoogle className="text-2xl" />
            Continue with Google
          </button>

          <button className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border hover:bg-gray-100 transition">
            <FaFacebook className="text-2xl text-blue-600" />
            Continue with Facebook
          </button>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don’t have an account?{" "}
          <span
            onClick={() => router.push("/signup")}
            className="text-indigo-600 font-semibold cursor-pointer"
          >
            Sign up
          </span>
        </p>
      </div>
    </motion.div>
  );
}
