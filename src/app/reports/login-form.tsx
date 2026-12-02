"use client";

import { useState } from "react";

export default function ReportsLoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/reports-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      setError(res.status === 401 ? "Incorrect password" : "Something went wrong. Try again.");
      setPassword("");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto">
      <div>
        <label htmlFor="reports-password" className="sr-only">
          Password
        </label>
        <input
          id="reports-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          className={`w-full bg-transparent border-b-2 ${
            error ? "border-proxima-red" : "border-proxima-offwhite/20"
          } text-proxima-offwhite text-center text-lg py-4 focus:outline-none focus:border-proxima-offwhite/60 transition-colors placeholder:text-proxima-offwhite/30`}
          autoFocus
          disabled={submitting}
        />
        {error && (
          <p role="alert" className="text-proxima-red text-sm text-center mt-4 font-mono">
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={submitting || !password}
        className="w-full bg-proxima-offwhite text-proxima-black py-4 font-sans font-medium text-sm tracking-wide hover:bg-proxima-offwhite/90 transition-colors disabled:opacity-50"
      >
        {submitting ? "..." : "View reports"}
      </button>
    </form>
  );
}
