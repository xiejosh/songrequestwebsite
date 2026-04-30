"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { SongRequest } from "@/lib/firebase";

export default function AdminClient({ initialRequests }: { initialRequests: SongRequest[] }) {
  const router = useRouter();
  const [requests, setRequests] = useState(initialRequests);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const pending = requests.filter((r) => r.status === "pending");
  const played = requests.filter((r) => r.status === "played");

  async function markPlayed(id: string) {
    setBusyId(id);
    const res = await fetch(`/api/admin/requests/${id}/played`, { method: "POST" });
    setBusyId(null);
    if (res.ok) {
      setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, status: "played" as const } : r)));
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    const res = await fetch(`/api/admin/requests/${id}`, { method: "DELETE" });
    setBusyId(null);
    if (res.ok) {
      setRequests((rs) => rs.filter((r) => r.id !== id));
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  function refresh() {
    startTransition(() => router.refresh());
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Requests</h1>
        <div className="flex gap-2 text-sm">
          <button
            onClick={refresh}
            className="rounded-md border border-neutral-800 px-3 py-1.5 hover:border-neutral-600"
          >
            Refresh
          </button>
          <button
            onClick={logout}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-neutral-400 hover:border-neutral-600 hover:text-neutral-100"
          >
            Log out
          </button>
        </div>
      </header>

      <Section title={`Pending (${pending.length})`}>
        {pending.length === 0 ? (
          <p className="text-sm text-neutral-500">No pending requests.</p>
        ) : (
          <ul className="space-y-2">
            {pending.map((r) => (
              <RequestRow
                key={r.id}
                request={r}
                busy={busyId === r.id}
                onPlayed={() => markPlayed(r.id)}
                onDelete={() => remove(r.id)}
              />
            ))}
          </ul>
        )}
      </Section>

      <Section title={`Played (${played.length})`}>
        {played.length === 0 ? (
          <p className="text-sm text-neutral-500">Nothing played yet.</p>
        ) : (
          <ul className="space-y-2">
            {played.map((r) => (
              <RequestRow
                key={r.id}
                request={r}
                busy={busyId === r.id}
                onDelete={() => remove(r.id)}
                muted
              />
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-sm font-medium uppercase tracking-wider text-neutral-400">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function RequestRow({
  request,
  busy,
  onPlayed,
  onDelete,
  muted,
}: {
  request: SongRequest;
  busy: boolean;
  onPlayed?: () => void;
  onDelete: () => void;
  muted?: boolean;
}) {
  return (
    <li
      className={`rounded-lg border border-neutral-800 bg-neutral-900/60 px-4 py-3 ${
        muted ? "opacity-60" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="break-words font-medium">{request.song}</p>
          <p className="mt-0.5 text-xs text-neutral-500">
            {new Date(request.created_at).toLocaleString()}
            {request.name ? <> · {request.name}</> : null}
          </p>
          {request.note && (
            <p className="mt-2 break-words text-sm text-neutral-300">{request.note}</p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          {onPlayed && (
            <button
              onClick={onPlayed}
              disabled={busy}
              className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              Played
            </button>
          )}
          <button
            onClick={onDelete}
            disabled={busy}
            className="rounded-md bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}
