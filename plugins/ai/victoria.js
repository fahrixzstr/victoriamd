import { UnlimitedAI } from "../../src/scraper/unlimitedai.js";
import te from "../../src/lib/victoria-error.js";

const pluginConfig = {
  name: "victoria-ai",
  alias: ["victoriaai", "victoria"],
  category: "ai",
  description: "Chat dengan Victoria Ai — Asisten bot cerdas",
  usage: ".victoria-ai <pertanyaan>",
  example: ".victoria-ai Apa itu Node.js?",
  isOwner: false,
  isplus: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 2,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const text = m.args.join(" ");
  if (!text) {
    return m.reply(
      `🤖 *victoria AI*\n\n` +
        `> Asisten cerdas siap membantu\n\n` +
        `*PENGGUNAAN:*\n` +
        `> *${m.prefix}victoria-ai <pertanyaan>*\n\n` +
        `*CONTOH:*\n` +
        `> *${m.prefix}victoria-ai Apa itu Node.js?*`
    );
  }

  await m.react("🕕");

  try {
    const result = await UnlimitedAI(text, "victoria-ai");

    if (!result.status) {
      await m.react("☢");
      return m.reply(`❌ *Victoria Error*\n\n> ${result.error || "Gagal mendapatkan respons"}`);
    }

    await m.react("✅");
    const reply = result.answer;
    await m.reply(reply.length > 4096 ? reply.slice(0, 4096) + "..." : reply);
  } catch (e) {
    console.error(e);
    await m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

export { pluginConfig as config, handler };
