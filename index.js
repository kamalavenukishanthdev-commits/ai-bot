const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI("AQ.Ab8RN6J0rPpZP3bPW82GegA3eCmd4G0GBt26NLMJXcfSNP_bmA");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session');
    const sock = makeWASocket({ auth: state });
    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
        if (!text || !text.startsWith(".ai ")) return;
        const question = text.replace(".ai ", "");
        const result = await model.generateContent("Nee oru Tanglish la pesura friendly friend. Itha badhil solu: " + question);
        const reply = result.response.text();
        await sock.sendMessage(msg.key.remoteJid, { text: reply });
    });
}
startBot();
