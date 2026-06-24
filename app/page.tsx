"use client";

import { useEffect, useState } from "react";

const API_KEY = "d8t2o4pr01qh5rf1g7j0d8t2o4pr01qh5rf1g7jg";

export default function Page() {
  const [stock, setStock] = useState("");
  const [stocks, setStocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ---------------- LOAD FROM STORAGE ----------------
  useEffect(() => {
    const saved = localStorage.getItem("stocks");
    if (saved) setStocks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("stocks", JSON.stringify(stocks));
  }, [stocks]);

  // ---------------- FETCH STOCK ----------------
  const fetchStock = async (symbol: string) => {
    const res = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`
    );
    const data = await res.json();

    return {
      symbol,
      price: data.c ?? 0,
      change: data.d ?? 0,
      percent: data.dp ?? 0,
      high: data.h ?? 0,
      low: data.l ?? 0,
      open: data.o ?? 0,
      trend: (data.d ?? 0) >= 0 ? "up" : "down",
    };
  };

  // ---------------- ADD STOCK ----------------
  const addStock = async () => {
    const sym = stock.trim().toUpperCase();
    if (!sym) return;

    setLoading(true);

    const data = await fetchStock(sym);

    setStocks((prev) => {
      if (prev.find((s) => s.symbol === sym)) return prev;
      return [...prev, data];
    });

    setStock("");
    setLoading(false);
  };

  // ---------------- REMOVE STOCK ----------------
  const removeStock = (symbol: string) => {
    setStocks((prev) => prev.filter((s) => s.symbol !== symbol));
  };

  // ---------------- AUTO REFRESH ----------------
  useEffect(() => {
    const interval = setInterval(async () => {
      if (stocks.length === 0) return;

      const updated = await Promise.all(
        stocks.map(async (s) => {
          const newData = await fetchStock(s.symbol);

          return {
            ...newData,
          };
        })
      );

      setStocks(updated);
    }, 5000);

    return () => clearInterval(interval);
  }, [stocks]);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8 flex flex-col items-center">

      {/* TITLE */}
      <h1 className="text-3xl font-bold mb-8">
        📊 Stock Screener Dashboard
      </h1>

      {/* INPUT */}
      <div className="flex gap-3">
        <input
          className="px-4 py-2 rounded-md w-72 bg-white text-black"
          placeholder="Enter stock (e.g. AAPL)"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />

        <button
          onClick={addStock}
          disabled={loading}
          className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 font-bold"
        >
          {loading ? "Adding..." : "Add"}
        </button>
      </div>

      {/* TABLE */}
      <div className="mt-10 w-full max-w-3xl">

        {stocks.length === 0 ? (
          <p className="text-gray-400 text-center">
            No stocks added yet
          </p>
        ) : (
          <>
            <table className="w-full bg-slate-800 rounded-lg overflow-hidden">
              <thead className="bg-slate-700">
                <tr>
                  <th className="p-3 text-left">Symbol</th>
                  <th className="p-3 text-left">Price</th>
                  <th className="p-3 text-left">Change %</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>

              <tbody>
                {stocks.map((s) => (
                  <tr key={s.symbol} className="border-t border-slate-700">

                    <td className="p-3">{s.symbol}</td>

                    <td className="p-3">${s.price}</td>

                    <td className={`p-3 ${s.change >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {s.percent?.toFixed(2)}%
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() => removeStock(s.symbol)}
                        className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded"
                      >
                        Remove
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

            {/* CHART (BAR STYLE) */}
            <div className="mt-8 bg-slate-800 p-4 rounded-lg">
              <h2 className="text-xl font-bold mb-4">
                📊 Change % Chart
              </h2>

              <div className="space-y-3">
                {stocks.map((s) => (
                  <div key={s.symbol} className="flex items-center gap-3">

                    <div className="w-16">{s.symbol}</div>

                    <div className="flex-1 bg-slate-700 h-3 rounded">
                      <div
                        className={`h-3 rounded ${
                          s.percent >= 0 ? "bg-green-500" : "bg-red-500"
                        }`}
                        style={{
                          width: `${Math.min(Math.abs(s.percent), 100)}%`,
                        }}
                      />
                    </div>

                    <div className="w-20 text-right">
                      {s.percent?.toFixed(2)}%
                    </div>

                  </div>
                ))}
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  );
}