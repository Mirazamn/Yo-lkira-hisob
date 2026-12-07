const U = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const T = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function cmd(c) {
  const r = await fetch(U, { method: "POST", headers: { Authorization: "Bearer " + T }, body: JSON.stringify(c) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
exports.get = async (k) => { const v = await cmd(["GET", k]); return v ? JSON.parse(v) : null; };
exports.set = (k, v) => cmd(["SET", k, JSON.stringify(v)]);
exports.tg = (chat, text) => fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: chat, text })
});
exports.fmt = (n) => new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " сум";
exports.nowTashkent = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 16);
