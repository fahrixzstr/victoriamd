import config from "../../config.js";
import { getDatabase } from "../../src/lib/victoria-database.js";
import {
  addJadibotplus,
  removeJadibotplus,
  getJadibotpluss,
} from "../../src/lib/victoria-jadibot-database.js";
const pluginConfig = {
  name: "addprem",
  alias: [
    "addplus",
    "setprem",
    "delprem",
    "delplus",
    "listprem",
    "premlist",
  ],
  category: "owner",
  description: "Kelola plus users",
  usage:
    ".addprem <nomor/@tag> [hari]\n.delprem <nomor/@tag>\n.listprem\n.cekprem <nomor/@tag>",
  example: ".addprem 6281234567890 30",
  isOwner: true,
  isplus: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true,
};

function formatDate(ts) {
  return new Date(ts).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function extractTarget(m) {
  if (m.quoted) return m.quoted.sender?.replace(/[^0-9]/g, "") || "";
  if (m.mentionedJid?.length)
    return m.mentionedJid[0]?.replace(/[^0-9]/g, "") || "";
  if (m.args?.length) return m.args[0].replace(/[^0-9]/g, "");
  return "";
}

function toMentionJid(value) {
  const number = String(value || "").replace(/[^0-9]/g, "");
  return number ? `${number}@s.whatsapp.net` : null;
}

async function handler(m, { sock, jadibotId, isJadibot }) {
  const db = getDatabase();
  const cmd = m.command.toLowerCase();

  const isAdd = ["addprem", "addplus", "setprem"].includes(cmd);
  const isDel = ["delprem", "delplus"].includes(cmd);
  const isList = ["listprem", "premlist"].includes(cmd);

  if (!db.data.plus) db.data.plus = [];

  if (isList) {
    if (isJadibot && jadibotId) {
      const jbpluss = getJadibotpluss(jadibotId);
      if (jbpluss.length === 0) {
        return m.reply(
          `💎 Belum ada plus di jadibot ini\nGunakan \`${m.prefix}addprem\` untuk menambah`,
        );
      }
      let txt = `💎 *DAFTAR plus JADIBOT* — ${jadibotId}\n\n`;
      const mentions = jbpluss
        .map((p) => (typeof p === "string" ? p : p.jid))
        .map(toMentionJid)
        .filter(Boolean);
      jbpluss.forEach((p, i) => {
        const num = typeof p === "string" ? p : p.jid;
        const number = String(num || "").replace(/[^0-9]/g, "");
        txt += `${i + 1}. @${number}\n`;
      });
      txt += `\nTotal: *${jbpluss.length}* plus`;
      return m.reply(txt, { mentions });
    }

    if (db.data.plus.length === 0) {
      return m.reply(`💎 Belum ada plus terdaftar`);
    }
    let txt = `💎 *DAFTAR plus*\n\n`;
    const now = Date.now();
    const mentions = db.data.plus
      .map((p) => (typeof p === "string" ? p : p.id))
      .map(toMentionJid)
      .filter(Boolean);
    db.data.plus.forEach((p, i) => {
      const num = typeof p === "string" ? p : p.id;
      const remaining =
        typeof p === "object" && p.expired
          ? Math.ceil((p.expired - now) / (1000 * 60 * 60 * 24))
          : null;
      const status =
        remaining === null
          ? "Permanent"
          : remaining > 0
            ? remaining + "d"
            : "Expired";
      const number = String(num || "").replace(/[^0-9]/g, "");
      txt += `${i + 1}. @${number} — ${status}\n`;
    });
    txt += `\nTotal: *${db.data.plus.length}* plus`;
    return m.reply(txt, { mentions });
  }

  let targetNumber = await extractTarget(m);

  if (!targetNumber) {
    return m.reply(
      `💎 *${isAdd ? "ADD" : "DEL"} plus*\n\nMasukkan nomor atau tag user\n\`Contoh: ${m.prefix}${cmd} 6281234567890\``,
    );
  }

  if (targetNumber.startsWith("0")) {
    targetNumber = "62" + targetNumber.slice(1);
  }

  if (targetNumber.length < 10 || targetNumber.length > 15) {
    return m.reply(`❌ Format nomor tidak valid`);
  }

  if (isJadibot && jadibotId) {
    if (isAdd) {
      if (addJadibotplus(jadibotId, targetNumber)) {
        await m.react("💎");
        return m.reply(
          `✅ Berhasil menambahkan *${targetNumber}* sebagai plus jadibot`,
        );
      } else {
        return m.reply(`❌ \`${targetNumber}\` sudah plus di Jadibot ini`);
      }
    } else if (isDel) {
      if (removeJadibotplus(jadibotId, targetNumber)) {
        await m.react("✅");
        return m.reply(
          `✅ Berhasil menghapus *${targetNumber}* dari plus jadibot`,
        );
      } else {
        return m.reply(`❌ \`${targetNumber}\` bukan plus di Jadibot ini`);
      }
    }
    return;
  }

  if (isAdd) {
    const existingIndex = db.data.plus.findIndex((p) =>
      typeof p === "string" ? p === targetNumber : p.id === targetNumber,
    );

    const days =
      parseInt(m.args?.find((a) => /^\d+$/.test(a) && a.length <= 4)) || 30;
    const pushName = m.quoted?.pushName || m.pushName || "Unknown";
    const now = Date.now();

    let newExpired;

    if (existingIndex !== -1) {
      const currentData = db.data.plus[existingIndex];
      const currentExpired =
        typeof currentData === "string" ? now : currentData.expired || now;
      const baseTime = currentExpired > now ? currentExpired : now;
      newExpired = baseTime + days * 24 * 60 * 60 * 1000;

      if (typeof currentData === "string") {
        db.data.plus[existingIndex] = {
          id: targetNumber,
          expired: newExpired,
          name: pushName,
          addedAt: now,
        };
      } else {
        db.data.plus[existingIndex].expired = newExpired;
        db.data.plus[existingIndex].name = pushName;
      }
    } else {
      newExpired = now + days * 24 * 60 * 60 * 1000;
      db.data.plus.push({
        id: targetNumber,
        expired: newExpired,
        name: pushName,
        addedAt: now,
      });
    }

    const jid = targetNumber + "@s.whatsapp.net";
    const user = db.getUser(jid) || db.setUser(jid);

    if (user.energi !== -1) {
      user.energi = config.energi?.plus || 999999;
    }
    user.isplus = true;

    db.setUser(jid, user);
    db.updateExp(jid, 200000);
    db.updateKoin(jid, 20000);

    db.save();

    await m.react("💎");
    return m.reply(
      `✅ Berhasil ${existingIndex !== -1 ? "memperpanjang" : "menambahkan"} plus *${targetNumber}* selama *${days} hari*\nExpired: *${formatDate(newExpired)}*`,
    );
  } else if (isDel) {
    const index = db.data.plus.findIndex((p) =>
      typeof p === "string" ? p === targetNumber : p.id === targetNumber,
    );

    if (index === -1) {
      return m.reply(`❌ *${targetNumber}* bukan plus`);
    }

    db.data.plus.splice(index, 1);

    const jid = targetNumber + "@s.whatsapp.net";
    const user = db.getUser(jid);
    if (user) {
      user.isplus = false;
      db.setUser(jid, user);
    }

    db.save();
    await m.react("✅");
    return m.reply(`✅ Berhasil menghapus *${targetNumber}* dari plus`);
  }
}

export { pluginConfig as config, handler };
