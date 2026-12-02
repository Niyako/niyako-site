import type { Config } from "@netlify/functions"

// Sprawdza, czy kanał niyakop jest live na Kicku. Przy błędzie zwraca live:false.
export default async () => {
  let live = false
  try {
    const r = await fetch("https://kick.com/api/v2/channels/niyakop", {
      headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 (niyako-site)" },
    })
    if (r.ok) {
      const j = await r.json()
      live = Boolean(j?.livestream?.is_live ?? j?.livestream)
    }
  } catch (err) {
    console.error(err)
  }
  return Response.json({ live }, { headers: { "Cache-Control": "public, max-age=60" } })
}

export const config: Config = { path: "/api/kick", method: "GET" }
