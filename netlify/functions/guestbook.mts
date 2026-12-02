import type { Config, Context } from "@netlify/functions"

// Zwraca wpisy z formularza "guestbook" (Netlify Forms), bez spamu.
// Wymaga zmiennej środowiskowej NETLIFY_TOKEN (scope: Functions).
// Usunięcie wpisu w panelu Netlify (Forms -> guestbook) usuwa go też ze strony.

const API = "https://api.netlify.com/api/v1"

export default async (req: Request, context: Context) => {
  const token = Netlify.env.get("NETLIFY_TOKEN")
  if (!token) return Response.json({ error: "missing token" }, { status: 500 })
  const auth = { headers: { Authorization: `Bearer ${token}` } }

  try {
    const formsRes = await fetch(`${API}/sites/${context.site.id}/forms`, auth)
    if (!formsRes.ok) throw new Error(`forms ${formsRes.status}`)
    const forms: Array<{ id: string; name: string }> = await formsRes.json()
    const form = forms.find((f) => f.name === "guestbook")
    if (!form) return Response.json([], { headers: cache() })

    const subRes = await fetch(`${API}/forms/${form.id}/submissions?per_page=100`, auth)
    if (!subRes.ok) throw new Error(`submissions ${subRes.status}`)
    const subs: Array<{ created_at: string; data: Record<string, string> }> = await subRes.json()

    const entries = subs
      .map((s) => ({
        nick: String(s.data?.nick ?? "").trim().slice(0, 30),
        msg: String(s.data?.wiadomosc ?? "").trim().slice(0, 280),
        date: new Date(s.created_at).toLocaleDateString("pl-PL", { timeZone: "Europe/Warsaw" }),
      }))
      .filter((e) => e.nick && e.msg)

    return Response.json(entries, { headers: cache() })
  } catch (err) {
    console.error(err)
    return Response.json({ error: "unavailable" }, { status: 502 })
  }
}

const cache = () => ({ "Cache-Control": "public, max-age=30" })

export const config: Config = { path: "/api/guestbook", method: "GET" }
