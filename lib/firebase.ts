import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore, Timestamp } from "firebase-admin/firestore";

let cachedDb: Firestore | null = null;

function getApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY must be set",
    );
  }
  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

export function db(): Firestore {
  if (cachedDb) return cachedDb;
  cachedDb = getFirestore(getApp());
  return cachedDb;
}

export type SongRequest = {
  id: string;
  song: string;
  name: string | null;
  note: string | null;
  status: "pending" | "played";
  created_at: string;
  ip: string | null;
};

export function toSongRequest(doc: FirebaseFirestore.QueryDocumentSnapshot): SongRequest {
  const d = doc.data();
  const ts = d.created_at as Timestamp | undefined;
  return {
    id: doc.id,
    song: String(d.song ?? ""),
    name: d.name ?? null,
    note: d.note ?? null,
    status: d.status === "played" ? "played" : "pending",
    created_at: ts ? ts.toDate().toISOString() : new Date(0).toISOString(),
    ip: d.ip ?? null,
  };
}
