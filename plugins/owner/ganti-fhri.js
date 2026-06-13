import fs from 'fs'
import path from 'path'
import te from '../../src/lib/victoria-error.js'
import { updateAssetUrl } from '../../src/lib/victoria-uploader.js'
const pluginConfig = {
    name: 'ganti-fhri.jpg',
    alias: ['gantifhri', 'setfhri'],
    category: 'owner',
    description: 'Ganti gambar fhri.jpg',
    usage: '.ganti-fhri.jpg (reply/kirim gambar)',
    example: '.ganti-fhri.jpg',
    isOwner: true,
    isplus: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
    if (!isImage) return m.reply(`🖼️ *ɢᴀɴᴛɪ fhri.JPG*\n\n> Kirim/reply gambar untuk mengganti\n> File: assets/images/fhri.jpg`)
    try {
        let buffer = m.quoted && m.quoted.isMedia ? await m.quoted.download() : await m.download()
        if (!buffer) return m.reply('❌ Gagal mendownload gambar')
        await m.reply(`⏳ Sedang mengupload gambar...`)
        try {
            const newUrl = await updateAssetUrl('fhri', buffer, 'fhri.jpg')
            m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Gambar fhri.jpg telah diganti ke URL baru:\n> ${newUrl}\n> Config telah diupdate secara realtime!`)
        } catch (e) {
            m.reply(`❌ Gagal mengupload gambar: ${e.message}`)
        }
    } catch (error) {
        await m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }