// GET /wake: our website knocks on the sleeping backend's door, and says whether it woke up.
//
// Who calls this: .github/workflows/scout-runs.yml, before every scheduled run.
// Why: since 18 Dec 2026 Render (the free host of our backend) refuses to wake up when most of GitHub's
// machines knock (it answers 502/429 straight away). It does wake up for other visitors, so GitHub asks
// this website to knock instead. Once the backend is awake, GitHub can talk to it directly.
//
// Safe to leave public: it takes no input and only opens /health, which anyone can already open.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export const dynamic = "force-dynamic"; // really knock every time, never answer from a cache
export const maxDuration = 60; // seconds Vercel lets this run; waking up takes about a minute

export async function GET() {
  // Stop a little before Vercel would cut us off, so the caller gets a clear answer instead of an error.
  // If the backend needs longer, that's fine: our knock already started it, and the caller asks again.
  const status = await fetch(`${API_URL}/health`, { cache: "no-store", signal: AbortSignal.timeout(55_000) })
    .then((r) => r.status, () => 0); // 0 = no answer in time
  return Response.json({ awake: status === 200, status });
}
