"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = () => {
    if (username === "admin" && password === "admin123") {
      router.push("/");
    } else {
      alert("Invalid Username or Password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">

  <div className="bg-slate-900/80 backdrop-blur-lg p-8 rounded-2xl shadow-2xl border border-slate-700 w-96">

    <div className="text-center mb-6">
      <h1 className="text-6xl">📈</h1>

      <h2 className="text-3xl font-extrabold text-blue-400 mt-2">
        Stock Screener
      </h2>

      <p className="text-gray-400 mt-2">
        Track • Analyze • Monitor Stocks
      </p>
    </div>

    <input
      type="text"
      placeholder="👤 Username"
      value={username}
      onChange={(e) => setUsername(e.target.value)}
      className="w-full p-3 mb-4 rounded-lg bg-slate-800 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />

   <input
  type={showPassword ? "text" : "password"}
  placeholder="🔒 Password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  className="w-full p-3 mb-4 rounded-lg bg-slate-800 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
/>

   <div className="flex justify-between items-center mb-6">

  <label className="text-gray-300 flex items-center gap-2">
    <input
      type="checkbox"
      checked={rememberMe}
      onChange={(e) => setRememberMe(e.target.checked)}
    />
    Remember Me
  </label>

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="text-blue-400 hover:text-blue-300"
  >
    {showPassword ? "Hide" : "Show"}
  </button>

</div>
      

    <button
      onClick={handleLogin}
      className="w-full bg-blue-600 hover:bg-blue-700 transition duration-300 py-3 rounded-lg font-bold text-lg"
    >
      🚀 Login
    </button>

    <p className="text-center text-gray-500 text-sm mt-6">
      Powered by Finnhub API
    </p>

  </div>

</div>
    
  );
}