const L = require("./_lib");
module.exports = async (req, res) => {
  if (!process.env.TG_SECRET || req.headers["x-telegram-bot-api-secret-token"] !== process.env.TG_SECRET) return res.status(401).end();
  const m = (req.body || {}).message;
  if (!m || !m.text) return res.json({ ok: true });
  const chat = m.chat.id, t = m.text.trim();
  if (t === "/start " + process.env.APP_PASSWORD) {
    await L.set("chat", chat);
    await L.tg(chat, "✅ Готово. Напоминания о долгах клиентов будут приходить сюда.\nКоманда /debts — список долгов.");
  } else if (t === "/debts") {
    if ((await L.get("chat")) !== chat) await L.tg(chat, "Сначала отправьте: /start ПАРОЛЬ");
    else {
      const st = (await L.get("state")) || {};
      const open = (st.debts || []).filter((d) => !d.paid).sort((a, b) => a.due.localeCompare(b.due));
      await L.tg(chat, open.length ? open.map((d) => `• ${d.client} — ${L.fmt(d.amount)} (до ${d.due.replace("T", " ")})`).join("\n") : "Долгов нет 👍");
    }
  } else if (t.startsWith("/start")) await L.tg(chat, "Отправьте: /start ПАРОЛЬ");
  res.json({ ok: true });
};
