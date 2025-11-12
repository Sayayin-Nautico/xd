const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const path = require('path');
const fs = require('fs')
const { YtDlp } = require('ytdlp-nodejs');
const ytdlp = new YtDlp({
    ffmpegPath: './ffmpeg-master-latest-win64-gpl/bin/ffmpeg.exe',
    
    

})
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer:{
        executablePath:'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
        headless:true    ,args: [
      '--no-sandbox',                     // necesario en Linux y algunos VPS
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',         // evita errores de memoria compartida
      '--disable-extensions',
      '--disable-gpu',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-features=TranslateUI,BlinkGenPropertyTrees'
    ],
    }
    
});
const qrcode = require('qrcode-terminal')
client.on('ready', () => console.log('✅ WhatsApp listo!'));
const searchYoutube = (query) => new Promise(async (resolve, reject) => {
    try {

        const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAQ%3D%3D`
        const results = await ytdlp.getInfoAsync(url, {
  dumpSingleJson: true,
  flatPlaylist: true,  // no descargues nada, solo lista
  playlistItems: "1-5" // 🔹 Esto limita a los primeros 5 resultados
});
        console.log(results)
        resolve(results.entries)
    } catch (error) {
        reject(error)
    }
})
let songResults = []
client.on('message_create', async (msg) => {
    const chat = await msg.getChat()
    if (!chat.isGroup && msg.type == "chat") {
        if (msg.body.startsWith('!escuchar')) {
            const searchArgs = msg.body.split(' ')
            const search = searchArgs.splice(1).join(" ")
            const results = await searchYoutube(search)
            msg.reply(`Elige que cancion quieres escuchar 🎧\n
            ${(results.map((e, index) => (
                (index > 0 ? `\n\n` : '') + `*${index + 1}* - ${e.title}`
            )))}
                `)
            songResults = results

        }
        if (!isNaN(msg.body) && msg.body <= songResults) {
            try {
                const selectedSong = songResults[msg.body - 1]
                const randomly = Date.now()
            const outputPath = `${randomly}.mp3`
            const audioPath = path.resolve(__dirname,outputPath)
            const rt = await ytdlp.downloadAsync(selectedSong.url, {
                format: {
                    filter: 'audioonly',
                    type: 'mp3',

                },
                output:outputPath
            })
            const media = MessageMedia.fromFilePath(audioPath)
            await msg.reply(media)
            fs.unlinkSync(outputPath)
            } catch (error) {
                msg.reply("Se ah producido un error, intentelo de nuevo mas tarde ❌")
                console.log(error)
            }

        }
        if (msg.body === "!testaudio") {
  }
    }

})
client.on('qr',(qr)=>{
    qrcode.generate(qr,{small:true},qr =>{
        console.log(qr)
    })
})
client.initialize();