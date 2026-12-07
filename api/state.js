const L = require("./_lib");
module.exports = async (req, res) => {
  if (!process.env.APP_PASSWORD || req.headers["x-pass"] !== process.env.APP_PASSWORD) return res.status(401).json({ error: "auth" });
  if (req.method === "GET") return res.json((await L.get("state")) || { tx: [], debts: [], cfg: null });
  if (req.method === "PUT") {
    const b = req.body || {};
    const old = (await L.get("state")) || {};
    const last = {};
    (old.debts || []).forEach((d) => { if (d.lastNotified) last[d.id] = d.lastNotified; });
    const debts = (b.debts || []).map((d) => (!d.lastNotified && last[d.id] ? { ...d, lastNotified: last[d.id] } : d));
    await L.set("state", { tx: b.tx || [], debts, cfg: b.cfg || null });
    return res.json({ ok: true });
  }
  res.status(405).end();
};
