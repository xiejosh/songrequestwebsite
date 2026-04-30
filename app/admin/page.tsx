import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { db, toSongRequest, type SongRequest } from "@/lib/firebase";
import AdminClient from "./admin-client";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  let requests: SongRequest[] = [];
  let loadError: string | null = null;
  try {
    const snap = await db()
      .collection("requests")
      .orderBy("created_at", "desc")
      .limit(500)
      .get();
    requests = snap.docs.map(toSongRequest);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Could not load requests";
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-rose-400">Could not load requests: {loadError}</p>
      </main>
    );
  }

  return <AdminClient initialRequests={requests} />;
}
