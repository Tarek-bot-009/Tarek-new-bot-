module.exports.config = {
  name: "info",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Tarek robot",
  description: "বট ও মালিকের পরিচয় দেখায়",
  commandCategory: "info",
  usages: "info",
  cooldowns: 5,
  dependencies: {}
};

const BOT = {
  name: "Robot 2.0",
  owner: "Tarek sarker",
  prefix: "/",
  messenger: "https://m.me/tarek.20.king",
};

const ME = {
  name: "তারেক সরকার",
  home: "ময়মনসিংহ",
  education: "অনার্স",
  facebook: "https://www.facebook.com/tarek.20.king",
};

function nowDhaka() {
  return new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
}

module.exports.run = async function ({ api, event }) {
  const lines = [
    `🤖 বটের নাম: ${BOT.name}`,
    `👑 বটের Owner: ${BOT.owner}`,
    `🔑 প্রিফিক্স: ${BOT.prefix}`,
    "",
    "👤 আমার পরিচয়",
    `📛 নাম: ${ME.name}`,
    `🏠 বাসা: ${ME.home}`,
    `🎓 পড়াশোনা: ${ME.education}`,
    `🕒 এখন সময়: ${nowDhaka()}`
  ];
  if (BOT.messenger) lines.push(`💬 মেসেঞ্জার: ${BOT.messenger}`);
  if (ME.facebook) lines.push(`🔗 ফেসবুক: ${ME.facebook}`);
  return api.sendMessage(lines.join("\n"), event.threadID, event.messageID);
};
