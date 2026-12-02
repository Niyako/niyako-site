import { getStore } from "@netlify/blobs"
import type { Config } from "@netlify/functions"

// Licznik unikalnych odwiedzin. Każdy nowy gość dopisuje osobny klucz
// (bez nadpisywania jednego licznika), a liczba = ilość kluczy.
const store = () => getStore({ name: "visits", consistency: "strong" })

export default async (req: Request) => {
  const s = store()
  try {
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}))
      const id = String(body?.id ?? "").replace(/[^a-z0-9-]/gi, "").slice(0, 40)
      if (id) await s.set(`v/${id}`, "1", { onlyIfNew: true })
    }
    const { blobs } = await s.list({ prefix: "v/" })
    return Response.json({ count: blobs.length }, { headers: { "Cache-Control": "no-store" } })
  } catch (err) {
    console.error(err)
    return Response.json({ error: "unavailable" }, { status: 502 })
  }
}

export const config: Config = { path: "/api/visits", method: ["GET", "POST"] }
