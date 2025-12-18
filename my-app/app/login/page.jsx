"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (data.success) {
        sessionStorage.setItem("crm_token", data.token);
        router.push("/");
      } else {
        setError("Incorrect password");
      }
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="p-10 rounded-xl bg-slate-900 border border-slate-800 min-w-[350px] shadow-2xl">
        <h2 className="mb-8 text-center text-3xl font-bold tracking-wider">
          CRM ADMIN DASHBOARD
        </h2>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && !loading && handleLogin()}
          placeholder="Enter password"
          disabled={loading}
          className="w-full p-3.5 mb-4 border border-slate-700 rounded-lg bg-slate-950 text-white outline-none text-base transition-colors focus:border-slate-500"
        />
        {error && (
          <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
        )}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full p-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 text-white border-none cursor-pointer disabled:cursor-not-allowed font-semibold text-base transition-colors"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </div>
    </div>
  );
}
