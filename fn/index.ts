// Yaxın Söz — sıralama serverdə hesablanır, gizli söz brauzerə getmir
import { Engine } from "./engine.js";
import { CURATED } from "./curated.js";
import { newVapid, send } from "./push.js";
const SITE = "https://sozu-tap.netlify.app/";
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "apikey,content-type,authorization", "Access-Control-Allow-Methods": "POST,GET,OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

let loading: Promise<void> | null = null, W: string[] = [], LONG = new Set<string>();
function load() {
  return loading ??= (async () => {
    const [m, b] = await Promise.all([fetch(SITE + "meta.json"), fetch(SITE + "data.bin")]);
    if (!m.ok || !b.ok) throw Error("assets");
    const meta = await m.json();
    Engine.init(meta, await b.arrayBuffer()); W = Engine.words();
    LONG = new Set(Object.keys(meta.c).filter((w) => meta.c[w][0].length >= 40));
  })().catch((e) => { loading = null; throw e; });
}
const cache = new Map<string, any>();
// gizli sözün əl ilə düzülmüş qonşuları 2-ci sıradan başlayır, qalanları öz sırası ilə arxaya keçir
function curate(word: string, R: any) {
  const list = (CURATED as Record<string, string>)[word];
  if (!list || LONG.has(word)) return R; // saytdakı uzun əl siyahısı varsa, o əsasdır
  const top = [R.order[0], ...list.split(" ").map((w) => Engine.index(w)).filter((i) => i !== undefined)];
  const set = new Set(top);
  const order = [...top, ...Array.from(R.order as ArrayLike<number>).filter((i) => !set.has(i))];
  order.forEach((i, p) => R.rank[i as number] = p + 1);
  return { ...R, order };
}
function rankOf(word: string) {
  let r = cache.get(word);
  if (!r) { r = curate(word, Engine.rank(word)); cache.set(word, r); if (cache.size > 8) cache.delete(cache.keys().next().value!); }
  return r;
}
class Msg extends Error {}
async function db(fn: string, args: unknown) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text(); const j = t ? JSON.parse(t) : null;
  if (!r.ok) { if (j?.code === "P0001") throw new Msg(j.message); console.error(fn, t); throw Error("db"); }
  return j;
}
const idx = (w: unknown) => { const i = typeof w === "string" ? Engine.index(w) : undefined; if (i === undefined) throw new Msg("Bu söz bazada yoxdur"); return i; };
// ipucu: ən yaxşı sıranın yarısından başlayır
function hintAt(R: any, best: number, used: Set<string>, min: number) {
  const top = Math.min(best, 4000), start = Math.max(min, Math.floor(top / 2));
  let r = start; while (r < top && used.has(W[R.order[r - 1]])) r++;
  if (r >= top) { r = start - 1; while (r >= min && used.has(W[R.order[r - 1]])) r--; }
  if (r < min || r >= best) throw new Msg("Uyğun ipucu qalmayıb");
  return r;
}

async function room(q: any) {
  const info = await db("ys_srv_secret", { p_code: q.code, p_key: q.key });
  if (!info?.w) return await db("ys_srv_act", { p_code: q.code, p_key: q.key, p_act: "expire", p_arg: {} });
  if (info.round !== q.round) throw new Msg("Raund artıq dəyişib");
  const R = rankOf(info.w); let w: string, r: number;
  if (q.act === "hint") {
    r = hintAt(R, info.best ?? 4000, new Set(info.used), 5); w = W[R.order[r - 1]];
  } else if (q.act === "guess") { const i = idx(q.w); w = W[i]; r = R.rank[i]; }
  else throw new Msg("Yanlış əməliyyat");
  return await db("ys_srv_act", { p_code: q.code, p_key: q.key, p_act: q.act, p_arg: { w, r, round: q.round } });
}

async function day(q: any) {
  if (typeof q.day !== "string" || !/^\d{4}-\d\d-\d\d$/.test(q.day)) throw new Msg("Yanlış tarix");
  const d = await db("ys_srv_day", { p_day: q.day });
  if (!d) throw new Msg("Bu tarix üçün oyun yoxdur");
  const R = rankOf(d.word);
  let state = q.token ? await db("ys_srv_state", { p_token: q.token, p_day: q.day }) : null;
  const clean = (a: unknown) => (Array.isArray(a) ? a.slice(0, 2000) : []).filter((w) => typeof w === "string" && Engine.index(w) !== undefined) as string[];
  let words: string[] = clean(state ? state.guesses : q.words);
  const res: any = {};
  let kind = "", w = "";
  if (q.op === "guess") { w = W[idx(q.w)]; kind = "guess"; }
  else if (q.op === "hint") {
    // pulsuz ipucu: ən yaxşının yarısı (ən çox 400-dən)
    const best = Math.min(400, ...words.map((x) => R.rank[Engine.index(x)!]));
    let r = best <= 2 ? 3 : Math.max(2, Math.floor(best / 2));
    const used = new Set(words); while (r < R.order.length && used.has(W[R.order[r - 1]])) r++;
    w = W[R.order[r - 1]]; kind = "hint";
  } else if (q.op === "giveup") kind = "giveup";
  else if (q.op !== "state") throw new Msg("Yanlış əməliyyat");
  if (kind && q.token) state = await db("ys_srv_move", { p_token: q.token, p_day: q.day, p_word: kind === "giveup" ? d.word : w, p_kind: kind });
  if (state) words = state.guesses;
  else if (w && !words.includes(w)) words = [...words, w];
  words = words.filter((x) => Engine.index(x) !== undefined); // oyundan çıxarılmış sözlər
  const rank = (x: string) => R.rank[Engine.index(x)!];
  res.guesses = words.map((x) => [x, rank(x)]);
  if (w) res.last = [w, rank(w)];
  res.no = d.no;
  res.hints = state ? state.hints : null;
  res.done = state ? (state.solved ? 1 : state.gave_up ? 2 : 0) : words.includes(d.word) ? 1 : kind === "giveup" || q.gave === true ? 2 : 0;
  // eyni cihazda söz artıq açılıbsa, başqa hesabın nəticəsi reytinqə düşmür
  if (typeof q.dev === "string" && q.dev.length <= 64) res.unranked = await db("ys_srv_seen", { p_token: q.token ?? null, p_day: q.day, p_dev: q.dev, p_reveal: !!res.done || q.op === "hint" }).catch(() => false);
  if (res.done) { res.word = d.word; res.top = R.order.slice(0, 100).map((i: number) => W[i]); }
  return res;
}

// bildiriş açarı bir dəfə yaradılıb bazada saxlanır
let vapidP: Promise<any> | null = null;
const vapid = () => vapidP ??= (async () => {
  const v = await db("ys_srv_vapid", {});
  if (v) return v;
  const n = await newVapid();
  return await db("ys_srv_vapid", { p_pub: n.pub, p_priv: n.priv });
})().catch((e) => { vapidP = null; throw e; });
async function push(q: any) {
  const t = await db("ys_srv_push_targets", { p_token: q.token ?? null, p_name: String(q.name ?? "") });
  if (!t.subs.length) return { sent: 0 };
  const v = await vapid(); let sent = 0;
  const payload = { title: "Yaxın Söz", body: `${t.from} səni oyuna çağırır`, code: t.code };
  await Promise.all(t.subs.map(async (sub: any) => {
    try {
      const r = await send(sub, v, payload, SITE);
      if (r.ok) sent++;
      else if (r.status === 404 || r.status === 410) await db("ys_srv_push_gone", { p_endpoint: sub.endpoint });
      else console.error("push", r.status, await r.text());
    } catch (e) { console.error("push", e); }
  }));
  return { sent };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const t0 = performance.now();
    if (req.method === "GET") { // sağlamlıq yoxlaması (gizli məlumat yoxdur)
      await load();
      const t1 = performance.now(); Engine.rank("kitab");
      return out({ ok: true, words: W.length, loadMs: Math.round(t1 - t0), rankMs: Math.round(performance.now() - t1) });
    }
    const text = await req.text(); if (text.length > 120000) return out({ message: "Sorğu çox böyükdür" }, 413);
    const q = JSON.parse(text);
    await db("ys_srv_hit", { p_ip: req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "" });
    if (q.a === "ping") return out({ ok: true });
    if (q.a === "vapid") return out({ key: (await vapid()).pub });
    if (q.a === "push") return out(await push(q));
    if (q.a === "pool") { // gizli söz siyahısını saytdakı meta.json ilə eyniləşdirir (giriş məlumatı yoxdur)
      await load(); const list = Engine.pick().map((i: number) => W[i]);
      return out({ n: await db("ys_srv_pool", { p_words: list }) });
    }
    await load();
    if (q.a === "room") return out(await room(q));
    if (q.a === "day") return out(await day(q));
    return out({ message: "Yanlış sorğu" }, 400);
  } catch (e) {
    if (e instanceof Msg) return out({ message: e.message }, 400);
    console.error(e); return out({ message: "Server xətası, bir az sonra yoxla" }, 500);
  }
});
