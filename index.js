require('dotenv').config();
const express = require('express');
const qrcode = require('qrcode-terminal');
const pino = require('pino');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
} = require('@whiskeysockets/baileys');
const path = require('path');
const fs = require('fs');

const logger = pino();
const app = express();
const PORT = process.env.PORT || 3000;
const OWNER_NUMBER = process.env.OWNER_NUMBER || '212653595016';

let sock = null;
let isConnected = false;

app.use(express.json());
app.get('/', (req, res) => {
  res.json({ status: isConnected ? 'online' : 'offline', bot: 'MAISTRO-BOT' });
});

app.listen(PORT, () => console.log(`✅ Express Server running on PORT: ${PORT}`));

const connectWhatsApp = async () => {
  const authPath = path.join(process.cwd(), 'auth');
  if (!fs.existsSync(authPath)) fs.mkdirSync(authPath, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(authPath);

  sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
  });

  sock.ev.on('connection.update', async (update) => {
    const { connection, qr } = update;
    if (qr) qrcode.generate(qr, { small: true });
    if (connection === 'open') {
      isConnected = true;
      console.log('✅ MAISTRO-BOT متصل بنجاح!');
    }
    if (connection === 'close') connectWhatsApp();
  });

  sock.ev.on('creds.update', saveCreds);
};

connectWhatsApp();
