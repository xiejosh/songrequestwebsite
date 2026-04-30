"use client";

import { useState } from "react";

export default function Home() {
  const [song, setSong] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "error">("idle");
  const [message, setMessage] = useState<string>("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!song.trim()) return;
    setStatus("submitting");
    setMessage("");
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ song, name, note }),
    });
    if (res.ok) {
      setStatus("ok");
      setMessage("Got it — request submitted.");
      setSong("");
      setName("");
      setNote("");
    } else {
      const data = await res.json().catch(() => ({}));
      setStatus("error");
      setMessage(data?.error ?? "Something went wrong.");
    }
  }

  const submitting = status === "submitting";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Song requests</h1>
      <p className="mt-2 text-sm text-neutral-400">Drop a song.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label className="block text-sm text-neutral-300">Song</label>
          <input
            value={song}
            onChange={(e) => setSong(e.target.value)}
            placeholder="Artist – Title"
            required
            maxLength={200}
            className="mt-1 w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none focus:border-neutral-600"
          />
        </div>
        <div>
          <label className="block text-sm text-neutral-300">
            Your name <span className="text-neutral-500">(optional)</span>
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            className="mt-1 w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none focus:border-neutral-600"
          />
        </div>
        <div>
          <label className="block text-sm text-neutral-300">
            Note <span className="text-neutral-500">(optional)</span>
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={3}
            className="mt-1 w-full rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-base outline-none focus:border-neutral-600"
          />
        </div>
        <button
          type="submit"
          disabled={submitting || !song.trim()}
          className="w-full rounded-md bg-white px-4 py-2 font-medium text-neutral-950 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Submit"}
        </button>
        {message && (
          <p
            className={
              status === "ok"
                ? "text-sm text-emerald-400"
                : status === "error"
                  ? "text-sm text-rose-400"
                  : "text-sm text-neutral-400"
            }
          >
            {message}
          </p>
        )}
      </form>
    </main>
  );
}
