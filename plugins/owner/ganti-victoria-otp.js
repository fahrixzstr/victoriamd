import fs from 'fs'
import path from 'path'
import te from '../../src/lib/victoria-error.js'
import { updateAssetUrl } from '../../src/lib/victoria-uploader.js'
const pluginConfig = {
    name: 'ganti-victoria-otp.jpg',
    alias: ['gantivictoriaotp', 'setvictoriaotp'],
    category: 'owner',
    description: 'Ganti gambar victoria-otp.jpg',
    usage: '.ganti-victoria-otp.jpg (reply/kirim gambar)',
    example: '.ganti-victoria-otp.jpg',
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
    if (!isImage) return m.reply(`🖼️ *ɢᴀɴᴛɪ victoria-OTP.JPG*\n\n> Kirim/reply gambar untuk mengganti\n> File: assets/images/victoria-otp.jpg`)
    try {
        let buffer = m.quoted && m.quoted.isMedia ? await m.quoted.download() : await m.download()
        if (!buffer) return m.reply('❌ Gagal mendownload gambar')
        await m.reply(`⏳ Sedang mengupload gambar...`)
        try {
            const newUrl = await updateAssetUrl('victoria-otp', buffer, 'victoria-otp.jpg')
            m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Gambar victoria-otp.jpg telah diganti ke URL baru:\n> ${newUrl}\n> Config telah diupdate secara realtime!`)
        } catch (e) {
            m.reply(`❌ Gagal mengupload gambar: ${e.message}`)
        }
    } catch (error) {
        await m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }