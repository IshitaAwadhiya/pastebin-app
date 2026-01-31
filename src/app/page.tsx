"use client";

import { useState } from "react";

export default function HomePage() {
  const [content, setContent] = useState("");
  const [ttlSeconds, setTtlSeconds] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreatedUrl(null);
    if (!content.trim()) {
      setError("Content is required and must be non-empty.");
      return;
    }
    setLoading(true);
    try {
      const body: { content: string; ttl_seconds?: number; max_views?: number } = {
        content: content.trim(),
      };
      if (ttlSeconds.trim()) {
        const ttl = parseInt(ttlSeconds, 10);
        if (Number.isNaN(ttl) || ttl < 1) {
          setError("TTL must be an integer >= 1.");
          setLoading(false);
          return;
        }
        body.ttl_seconds = ttl;
      }
      if (maxViews.trim()) {
        const mv = parseInt(maxViews, 10);
        if (Number.isNaN(mv) || mv < 1) {
          setError("Max views must be an integer >= 1.");
          setLoading(false);
          return;
        }
        body.max_views = mv;
      }
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create paste.");
        setLoading(false);
        return;
      }
      setCreatedUrl(data.url);
      setContent("");
      setTtlSeconds("");
      setMaxViews("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Create a paste</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-zinc-400 mb-1">
              Content *
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-zinc-600"
              placeholder="Paste your text here..."
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="ttl" className="block text-sm font-medium text-zinc-400 mb-1">
                TTL (seconds, optional)
              </label>
              <input
                id="ttl"
                type="number"
                min={1}
                value={ttlSeconds}
                onChange={(e) => setTtlSeconds(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-600"
                placeholder="e.g. 60"
              />
            </div>
            <div>
              <label htmlFor="maxViews" className="block text-sm font-medium text-zinc-400 mb-1">
                Max views (optional)
              </label>
              <input
                id="maxViews"
                type="number"
                min={1}
                value={maxViews}
                onChange={(e) => setMaxViews(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-600"
                placeholder="e.g. 5"
              />
            </div>
          </div>
          {error && (
            <p className="text-red-400 text-sm" role="alert">
              {error}
            </p>
          )}
          {createdUrl && (
            <div className="rounded-lg bg-zinc-800/50 border border-zinc-700 p-3">
              <p className="text-sm text-zinc-400 mb-1">Shareable link:</p>
              <a
                href={createdUrl}
                className="text-emerald-400 hover:underline break-all"
              >
                {createdUrl}
              </a>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 rounded-lg text-sm font-medium"
          >
            {loading ? "Creating…" : "Create paste"}
          </button>
        </form>
      </div>
    </main>
  );
}
