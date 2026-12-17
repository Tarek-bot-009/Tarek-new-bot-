const axios = require("axios");

module.exports.config = {
  name: "baby",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "ULLASH (fixed)",
  description: "বেবি বলে ডাকলে একটা উত্তর দেয় (AI দিয়ে)",
  commandCategory: "Chat",
  usages: "baby [প্রশ্ন]",
  cooldowns: 3,
  prefix: true,
  dependencies: { "axios": "" }
};

const SYSTEM = "তুমি একটা বন্ধুত্বপূর্ণ বাংলা বট। সংক্ষেপে, ভদ্রভাবে উত্তর দাও। কাউকে গালি দিও না, অশালীন বা যৌন কথা বলো না। মার্কডাউন (** বা #) ব্যবহার কোরো না।";

const GREETINGS = [
  "হ্যাঁ বলো, শুনছি 🙂",
  "কী করতে পারি তোমার জন্য? 😊",
  "বলো, কী জানতে চাও? 🙂",
  "হুম, বলো 😊"
];

// Gemini কী: config.json এর ai.apiKey (ai কমান্ডের মতো)
function getGeminiKey() {
  const c = (global.configModule && global.configModule.ai) || (global.config && global.config.ai) || {};
  return c.apiKey || "";
}

async function askAI(question) {
  const key = getGeminiKey();
  if (!key) return null;
  const r = await axios.post(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
    {
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: question }] }],
      generationConfig: { maxOutputTokens: 400 }
    },
    { params: { key }, timeout: 45000 }
  );
  const parts = r.data && r.data.candidates && r.data.candidates[0] && r.data.candidates[0].content && r.data.candidates[0].content.parts;
  const text = (parts || []).map(p => p.text || "").join("").replace(/\*\*(.+?)\*\*/gs, "$1").replace(/^#{1,6}\s*/gm, "").trim();
  return text || null;
}

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const question = (args || []).join(" ").trim();

  if (!question) {
    return api.sendMessage(GREETINGS[Math.floor(Math.random() * GREETINGS.length)], threadID, messageID);
  }

  try {
    const ans = await askAI(question);
    if (!ans) return api.sendMessage("AI চালু নেই। config.json এ ai এর apiKey বসাও।", threadID, messageID);
    return api.sendMessage(ans.slice(0, 1800), threadID, messageID);
  } catch (e) {
    console.log("[baby error]", e && e.message || e);
    return api.sendMessage("😔 এখন উত্তর দিতে পারছি না। একটু পরে আবার চেষ্টা করো।", threadID, messageID);
  }
};

// শুধু "baby ..." বা "বেবি ..." দিয়ে শুরু হলে উত্তর (প্রতিটা কথায় নয়, তাই স্প্যাম কম)
module.exports.handleEvent = async function ({ api, event }) {
  const raw = String(event.body || "").trim();
  const m = raw.match(/^(baby|বেবি)\s+(.+)$/i);
  if (!m) return;
  return module.exports.run({ api, event, args: m[2].split(/\s+/) });
};
