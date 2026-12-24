// ====== Mirai মডিউল কনফিগ ======
module.exports.config = {
  name: "baby",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "乛 M𝆠፝֟R ཐི༏ཋྀ JU𝆠፝֟W𝆠፝֟ELꜛཐི༏ཋྀ࿐",
  description: "বেবি বট - AI চ্যাট ও ফানি রিপ্লাই",
  commandCategory: "chat",
  usages: "[মেসেজ]",
  cooldowns: 2
};

// ====== AI উত্তর আনা ও পাঠানো ======
async function askAI(api, event, query) {
  const { threadID, messageID, senderID } = event;
  await sendTypingIndicator(api, threadID);
  try {
    const res = await axios.get(baseApiUrl, {
      params: { text: query, senderID, font: 1 },
      timeout: 15000
    });
    const reply = (res.data && res.data.reply) || "কিছু একটা সমস্যা হয়েছে 😢";
    await stopTypingIndicator(api, threadID);
    await sendTracked(api, processReply(reply), threadID, messageID);
  } catch (e) {
    await stopTypingIndicator(api, threadID);
    await sendTracked(api, "এখন API এর সাথে যোগাযোগ করা যাচ্ছে না 😢", threadID, messageID);
  }
}

// ====== কমান্ড: /baby <মেসেজ> ======
module.exports.run = async function ({ api, event, args }) {
  const query = args.join(" ").trim();
  if (!query) {
    const pick = funnyReplies[Math.floor(Math.random() * funnyReplies.length)];
    const sent = await sendTracked(api, processReply(pick), event.threadID, event.messageID);
    if (sent && sent.messageID) funnyMessageIDs.add(sent.messageID);
    return;
  }
  return askAI(api, event, query);
};

// ====== অটো রেসপন্স: "baby hi", "bot kemon acho" বা বটের মেসেজে রিপ্লাই ======
module.exports.handleEvent = async function ({ api, event }) {
  const { threadID, messageID, body, messageReply } = event;
  if (!body || !body.trim()) return;
  if (alreadyHandled(messageID)) return;

  const prefix = (global.config && global.config.PREFIX) || "/";
  const text = body.trim();
  if (text.startsWith(prefix)) return; // কমান্ড হলে run() সামলাবে

  // বটের নিজের মেসেজে রিপ্লাই দিলে AI উত্তর
  if (messageReply && babyMessageIDs.has(messageReply.messageID)) {
    return askAI(api, event, text);
  }

  // ট্রিগার শব্দ আছে কিনা (আলাদা শব্দ হিসেবে, যেমন "bottle" এ ট্রিগার নয়)
  const words = text.toLowerCase().split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}]/gu, ""));
  const triggers = TRIGGER_WORDS.map(t => t.toLowerCase());
  const hit = words.find(w => triggers.includes(w));
  if (!hit) return;

  // শুধু ট্রিগার শব্দ থাকলে ফানি রিপ্লাই
  const rest = words.filter(w => w && !triggers.includes(w));
  if (rest.length === 0) {
    const pick = funnyReplies[Math.floor(Math.random() * funnyReplies.length)];
    const sent = await sendTracked(api, processReply(pick), threadID, messageID);
    if (sent && sent.messageID) funnyMessageIDs.add(sent.messageID);
    return;
  }

  // ট্রিগার শব্দসহ প্রশ্ন থাকলে AI উত্তর
  return askAI(api, event, text);
};
