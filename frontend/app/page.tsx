"use client";

import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);
    setError("");

    try {
      // 1) Fetch prediction
      const predRes = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!predRes.ok) throw new Error("Prediction API error");
      const predData = await predRes.json();

      // 2) Fetch explanation (attention scores)
      const explainRes = await fetch("http://127.0.0.1:8000/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!explainRes.ok) throw new Error("Explanation API error");
      const explainData = await explainRes.json();

      // Merge results
      setResult({
        ...predData,
        explanation: explainData.tokens,
      });
    } catch (err) {
      console.error(err);
      setError("Could not reach backend. Make sure FastAPI is running.");
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6 flex justify-center items-start">
      <div className="bg-white shadow-xl rounded-xl p-8 max-w-3xl w-full">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Fake Job Posting Detector
        </h1>

        {/* Input Box */}
        <textarea
          className="w-full p-4 border rounded-lg text-gray-700 focus:ring focus:ring-blue-300"
          rows={6}
          placeholder="Paste a job description here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        {/* Analyze Button */}
        <button
          onClick={handleAnalyze}
          disabled={loading || text.trim() === ""}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition disabled:bg-gray-400"
        >
          {loading ? "Analyzing..." : "Check Job Posting"}
        </button>

        {/* Error */}
        {error && <p className="text-red-600 mt-4 text-center">{error}</p>}

        {/* RESULT BLOCK */}
        {result && (
          <div className="mt-6 p-6 border rounded-lg bg-gray-50">
            <h2 className="text-xl font-bold mb-4">Result</h2>

            <p className="text-lg">
              <strong>Prediction:</strong>{" "}
              <span
                className={
                  result.prediction === "Fake Job"
                    ? "text-red-600 font-bold"
                    : "text-green-600 font-bold"
                }
              >
                {result.prediction}
              </span>
            </p>

            <p className="mt-2">
              <strong>Confidence:</strong>{" "}
              {(result.confidence * 100).toFixed(2)}%
            </p>

            {/* PROBABILITY BARS */}
            <div className="mt-4">
              <strong>Probabilities:</strong>

              {/* REAL */}
              <div className="mt-2">
                <p>Real: {(result.probabilities.real * 100).toFixed(2)}%</p>
                <div className="w-full bg-gray-300 h-3 rounded">
                  <div
                    className="bg-green-500 h-3 rounded"
                    style={{
                      width: `${result.probabilities.real * 100}%`,
                    }}
                  ></div>
                </div>
              </div>

              {/* FAKE */}
              <div className="mt-3">
                <p>Fake: {(result.probabilities.fake * 100).toFixed(2)}%</p>
                <div className="w-full bg-gray-300 h-3 rounded">
                  <div
                    className="bg-red-500 h-3 rounded"
                    style={{
                      width: `${result.probabilities.fake * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* EXPLANATION */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-2">
                Why this prediction?
              </h3>

              <div className="p-4 bg-gray-100 rounded-md leading-loose flex flex-wrap">
                {result.explanation?.map((item: any, idx: number) => {
                  const intensity = Math.min(item.score * 6, 1); // normalize
                  const bg = `rgba(255, 0, 0, ${intensity})`;

                  return (
                    <span
                      key={idx}
                      style={{
                        backgroundColor: bg,
                        padding: "2px 4px",
                        borderRadius: "4px",
                        marginRight: "4px",
                        marginBottom: "4px",
                      }}
                    >
                      {item.token.replace("▁", " ")}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}