"use client";

import { useEffect, useState } from "react";

const API_KEY = "d8t2o4pr01qh5rf1g7j0d8t2o4pr01qh5rf1g7jg";

export default function Page() {
  const [stock, setStock] = useState("");
  const [stocks, setStocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
const [error, setError] = useState("");
const [search, setSearch] = useState("");
const [sortBy, setSortBy] = useState("symbol");
const [selectedStock, setSelectedStock] = useState<any>(null);
const[lastUpdated,setLastUpdated]=useState(" ");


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
  const refreshAllStocks = async () => {
    setRefreshing(true);
  const updated = await Promise.all(
    stocks.map(async (s) => {
      return await fetchStock(s.symbol);
    })
  );

  setStocks(updated);
  setLastUpdated(new Date().toLocaleTimeString());
  setRefreshing(false);
};

  // ---------------- ADD STOCK ----------------
  const addStock = async () => {
    setError("")
    const sym = stock.trim().toUpperCase();

if (!sym) {
  setError("Please enter a stock symbol.");
  return;
}
   

    setLoading(true);

    const data = await fetchStock(sym);

    setStocks((prev) => {

  if (prev.find((s) => s.symbol === sym)) {
    setError("This stock is already added.");
    return prev;
  }

  return [...prev, data];
});

    setStock("");
    setLoading(false);
  };

  // ---------------- REMOVE STOCK ----------------

  const exportCSV = () => {
  const headers = [
    "Symbol",
    "Price",
    "Change %",
    "High",
    "Low",
    "Open",
  ];

  const rows = stocks.map((s) => [
    s.symbol,
    s.price,
    s.percent,
    s.high,
    s.low,
    s.open,
  ]);

  const csv = [
    headers.join(","),
    ...rows.map((r) => r.join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv" });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;

  a.download = "stocks.csv";

  a.click();

  URL.revokeObjectURL(url);
};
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
    }, 15000);

    return () => clearInterval(interval);
  }, [stocks]);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8 flex flex-col items-center">

      <div className="text-center mb-8">

  <h1 className="text-5xl font-extrabold text-blue-400">
    📈 Real-Time Stock Screener
  </h1>

  <p className="text-gray-400 mt-2 text-lg">
    Track live stock prices with beautiful analytics
  </p>

</div>

   

      {/* INPUT */}
      <div className="flex gap-3">
        <input
          className="px-4 py-2 rounded-md w-72 bg-white text-black"
          placeholder="Enter stock (e.g. AAPL)"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          onKeyDown={(e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addStock();
  }
}}
        />

        <button
          onClick={addStock}
          disabled={loading || stock.trim() === ""}
          className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 font-bold"
        >
          {loading ? "Adding..." : "Add"}
        </button>
      </div>
      <div className="mt-4 flex gap-3">
  <button
    onClick={exportCSV}
    disabled={stocks.length === 0}
    className={`px-4 py-2 rounded font-bold ${
      stocks.length === 0
        ? "bg-gray-500 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700"
    }`}
  >
    📥 Export CSV
  </button>

  <button
    onClick={refreshAllStocks}
    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-bold"
  >
    🔄 Refresh All
  </button>
</div>
      {error && (
  <p className="text-red-400 mt-3 font-semibold">
    {error}
  </p>
)}
{lastUpdated && (
  <p className="text-gray-400 mt-2">
    🕒 Last Updated: {lastUpdated}
  </p>
)}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-5xl mt-8 mb-8">

  <div className="bg-slate-800 rounded-lg p-4 text-center shadow-lg">
    <h2 className="text-gray-400">Total Stocks</h2>
    <p className="text-3xl font-bold text-blue-400">
      {stocks.length}
    </p>
  </div>

  <div className="bg-slate-800 rounded-lg p-4 text-center shadow-lg">
    <h2 className="text-gray-400">Gainers</h2>
    <p className="text-3xl font-bold text-green-400">
      {stocks.filter(s => s.percent >= 0).length}
    </p>
  </div>

  <div className="bg-slate-800 rounded-lg p-4 text-center shadow-lg">
    <h2 className="text-gray-400">Losers</h2>
    <p className="text-3xl font-bold text-red-400">
      {stocks.filter(s => s.percent < 0).length}
    </p>
  </div>

  <div className="bg-slate-800 rounded-lg p-4 text-center shadow-lg">
    <h2 className="text-gray-400">Market</h2>
    <p className="text-3xl font-bold text-yellow-400">
      LIVE
    </p>
  </div>

</div>
<div className="mt-6 w-full max-w-md">
  <input
    type="text"
    placeholder="🔍 Search by Stock Symbol(e.g. AAPL)"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-full px-4 py-2 rounded-md bg-white text-black"
  />
</div>
<div className="mt-4 w-full max-w-md">
  <select
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
    className="w-full px-4 py-2 rounded-md bg-white text-black"
  >
    <option value="symbol">Sort by Symbol</option>
    <option value="price">Sort by Price</option>
    <option value="change">Sort by Change %</option>
  </select>
</div>
{selectedStock && (
  <div className="w-full max-w-3xl bg-slate-800 p-5 rounded-lg mb-6 shadow-lg">

   <div className="flex justify-between items-center mb-4">

  <h2 className="text-2xl font-bold">
    📈 {selectedStock.symbol}
  </h2>

  <button
    onClick={() => setSelectedStock(null)}
    className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded"
  >
    ✖ Close
  </button>

</div>
    <div className="grid grid-cols-2 gap-4">

      <p><strong>Price:</strong> ${selectedStock.price}</p>

      <p><strong>Change:</strong> {selectedStock.percent.toFixed(2)}%</p>

      <p><strong>High:</strong> ${selectedStock.high}</p>

      <p><strong>Low:</strong> ${selectedStock.low}</p>

      <p><strong>Open:</strong> ${selectedStock.open}</p>

      <p>
  <strong>Trend:</strong>{" "}
  <span
    className={
      selectedStock.trend === "up"
        ? "text-green-400 font-bold"
        : "text-red-400 font-bold"
    }
  >
    {selectedStock.trend === "up" ? "📈 Upward" : "📉 Downward"}
  </span>
</p>

    </div>

  </div>
)}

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
                {stocks
  .filter((s) =>
    s.symbol.toLowerCase().includes(search.toLowerCase())
  )
  .sort((a, b) => {
    if (sortBy === "price") return b.price - a.price;

    if (sortBy === "change") return b.percent - a.percent;

    return a.symbol.localeCompare(b.symbol);
  })
  .map((s) => (
 
                 <tr
  key={s.symbol}
  onClick={() => setSelectedStock(s)}
  className="border-t border-slate-700 cursor-pointer hover:bg-slate-700 transition duration-200"
>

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