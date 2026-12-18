const axios = require('axios');
const fs = require('fs');

module.exports = {
  config: {
    name: "4k",
    version: "1.0.1",
    hasPermssion: 0,
    credits: "SHAHADAT SAHU", //don't change credit
    description: "Enhance Photo - Reply with image to upscale",
    commandCategory: "Image Editing Tools",
    usages: "Reply to an image",
    cooldowns: 5
  },

  handleEvent: async ({ api, event }) => {
    const { body, messageReply, threadID, messageID } = event;
    if (body?.toLowerCase().trim() === "4k") {
      if (!messageReply?.attachments?.length)
        return api.sendMessage("📸 Please reply to an image!", threadID, messageID);

      await processImage(api, threadID, messageID, messageReply);
    }
  },

  run: async ({ api, event }) => {
    const { threadID, messageID, messageReply } = event;
    if (!messageReply?.attachments?.length)
      return api.sendMessage("📸 Reply to an image to enhance!", threadID, messageID);

    await processImage(api, threadID, messageID, messageReply);
  }
};

async function processImage(api, threadID, messageID, messageReply) {
  const cacheDir = __dirname + "/cache";
  const tempPath = cacheDir + "/4k.jpg";
  const img = messageReply.attachments[0].url;

  let waitID = null;
  const removeWait = () => {
    try {
      if (waitID) {
        const r = api.unsendMessage(waitID);
        if (r && r.catch) r.catch(() => {});
      }
    } catch (e) {}
  };

  try {
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

    const configUrl =
      "https://raw.githubusercontent.com/shahadat-sahu/SAHU-API/refs/heads/main/SAHU-API.json";
    const apiConfig = await axios.get(configUrl, { timeout: 15000 });
    const apiUrl = apiConfig.data["4k"];
    if (!apiUrl) throw new Error("4k API URL config এ নেই");

    api.sendMessage("⏳ Enhancing your photo in 4K...", threadID, (err, info) => {
      if (!err && info) waitID = info.messageID;
    });

    const enhanceUrl = `${apiUrl}?imageUrl=${encodeURIComponent(img)}`;
    const res = await axios.get(enhanceUrl, { timeout: 60000 });
    const resultImg = res.data?.result;
    if (!resultImg) throw new Error("API থেকে result আসেনি");

    const buffer = (await axios.get(resultImg, { responseType: "arraybuffer", timeout: 60000 })).data;
    fs.writeFileSync(tempPath, Buffer.from(buffer));

    removeWait();
    api.sendMessage(
      {
        body: "✔️ 4K Enhance Successful!",
        attachment: fs.createReadStream(tempPath)
      },
      threadID,
      () => {
        try { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); } catch (e) {}
      },
      messageID
    );
  } catch (e) {
    removeWait();
    console.log("[4k error]", e && e.message || e);
    api.sendMessage("❌ API Error! Boss JUWEL ke message din!", threadID, messageID);
  }
  }
