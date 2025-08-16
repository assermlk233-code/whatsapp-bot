const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason
} = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");

async function startBot() {
    const sessionPath = "./session";

    // لو الفولدر مش موجود، اعمله
    if (!fs.existsSync(sessionPath)) {
        fs.mkdirSync(sessionPath, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    });

    sock.ev.on("connection.update", (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === "close") {
            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;

            if (shouldReconnect) {
                console.log("🔄 إعادة الاتصال...");
                startBot();
            } else {
                console.log("⚠️ الجلسة فاسدة، تسجيل دخول جديد...");
                fs.rmSync(sessionPath, { recursive: true, force: true });
                startBot();
            }
        } else if (connection === "open") {
            console.log("✅ البوت متصل وجاهز للعمل!");
        }
    });

    sock.ev.on("creds.update", saveCreds);
}

startBot();
