const L = require("./_lib");
module.exports = async (req, res) => {
  const s = process.env.CRON_SECRET;
  if (!s || !(req.headers.authorization === "Bearer " + s || req.query.key === s)) return res.status(401).end();
  const chat = await L.get("chat");
  const st = await L.get("state");
  if (!chat || !st) return res.json({ sent: 0 });
  const now = L.nowTashkent();
  let sent = 0;
  for (const d of st.debts || []) {
    if (d.paid || !d.due || d.due > now) continue;
    const last = d.lastNotified ? Date.parse(d.lastNotified) : 0;
    if (Date.now() - last < 20 * 3600e3) continue;
    await L.tg(chat, `⏰ Напомните клиенту: ${d.client}\nСумма: ${L.fmt(d.amount)}\nСрок: ${d.due.replace("T", " ")}${d.note ? "\n" + d.note : ""}`);
    d.lastNotified = new Date().toISOString();
    sent++;
  }
  if (sent) await L.set("state", st);
  res.json({ sent });
};
