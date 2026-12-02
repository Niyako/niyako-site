import type { Config, Context } from "@netlify/functions"

// Zwraca wpisy z formularza "guestbook" (Netlify Forms), bez spamu.
// Wymaga zmiennej środowiskowej NETLIFY_TOKEN (scope: Functions).
// Usunięcie wpisu w panelu Netlify (Forms -> guestbook) usuwa go też ze strony.

const API = "https://api.netlify.com/api/v1"

// Filtr obelg/wulgaryzmów: takie wpisy nie pokazują się na stronie
// (zostają w panelu Netlify do usunięcia). Dopisuj słowa w razie potrzeby.
const BLOCK = [
  "nigg", "nigga", "czarnuch", "murzyn", "pedal", "pedał", "ciota", "cwel", "faggot", "fag", "retard", "kys",
  "kurw", "chuj", "huj", "jeban", "jebac", "jebać", "pierdol", "spierdal", "suka", "dziwk", "szmat", "cipa", "kutas",
  "fuck", "cunt", "whore", "slut", "bitch", "hitler", "heil", "88",
]
const norm = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l")
    .replace(/[0@]/g, "o").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/\$/g, "s")
    .replace(/[^a-z]/g, "")
const blocked = (t: string) => {
  const n = norm(t)
  return BLOCK.some((w) => (/^\d+$/.test(w) ? new RegExp(`(^|\\D)${w}(\\D|$)`).test(t) : n.includes(norm(w))))
}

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
      .filter((e) => e.nick && e.msg && !blocked(e.nick) && !blocked(e.msg))

    return Response.json(entries, { headers: cache() })
  } catch (err) {
    console.error(err)
    return Response.json({ error: "unavailable" }, { status: 502 })
  }
}

const cache = () => ({ "Cache-Control": "public, max-age=30" })

export const config: Config = { path: "/api/guestbook", method: "GET" }
