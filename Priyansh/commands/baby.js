/*
 * Credit: 乛 M𝆠፝֟R ཐི༏ཋྀ JU𝆠፝֟W𝆠፝֟ELꜛཐི༏ཋྀ࿐
 * (এই credit লাইনটি বদলাবেন না)
 */

const axios = require("axios");

// ====== API URL ======
const baseApiUrl = "https://noobs-api.top/dipto/baby";

// ====== নাম (শুধু এখানে বদলালেই সব রিপ্লাইয়ে বসবে) ======
const CAPTION_NAME = "Tarek sarker";

let count_req = 0;

// ====== ডাবল রিপ্লাই গার্ড ======
const handledMessages = new Set();
function alreadyHandled(id) {
  if (!id) return false;
  if (handledMessages.has(id)) return true;
  handledMessages.add(id);
  setTimeout(() => handledMessages.delete(id), 60000);
  return false;
}

// ====== বটের নিজের পাঠানো মেসেজ ট্র্যাক ======
const babyMessageIDs = new Set();
function trackMessage(id) {
  if (!id) return;
  babyMessageIDs.add(id);
  if (babyMessageIDs.size > 3000) {
    babyMessageIDs.delete(babyMessageIDs.values().next().value);
  }
}

const funnyMessageIDs = new Set();

function sendTracked(api, msg, threadID, replyToID) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (info) => { if (!done) { done = true; resolve(info); } };
    const cb = (err, info) => {
      if (!err && info && info.messageID) trackMessage(info.messageID);
      finish(info);
    };
    try {
      if (replyToID) api.sendMessage(msg, threadID, cb, replyToID);
      else api.sendMessage(msg, threadID, cb);
    } catch (e) { finish(null); }
    setTimeout(() => finish(null), 15000);
  });
}

// ====== ট্রিগার শব্দ ======
const TRIGGER_WORDS = [
  "baby", "bot", "bby", "jan", "bbz", "kolixa", "babu",
  "nila", "jui", "tisha", "pia", "pakhi", "mim", "maria", "hippi", "mari", "xan",
  "নিলা", "নীলা", "জুই", "তিশা", "পিয়া", "পাখি", "মিম",
  "জান", "বট", "বেবি", "বাবু"
];

// ====== বোল্ড ফন্ট ======
function toBoldFont(text) {
  const map = {
    'A':'𝗔','B':'𝗕','C':'𝗖','D':'𝗗','E':'𝗘','F':'𝗙','G':'𝗚','H':'𝗛','I':'𝗜','J':'𝗝','K':'𝗞','L':'𝗟','M':'𝗠','N':'𝗡','O':'𝗢','P':'𝗣','Q':'𝗤','R':'𝗥','S':'𝗦','T':'𝗧','U':'𝗨','V':'𝗩','W':'𝗪','X':'𝗫','Y':'𝗬','Z':'𝗭',
    'a':'𝗮','b':'𝗯','c':'𝗰','d':'𝗱','e':'𝗲','f':'𝗳','g':'𝗴','h':'𝗵','i':'𝗶','j':'𝗷','k':'𝗸','l':'𝗹','m':'𝗺','n':'𝗻','o':'𝗼','p':'𝗽','q':'𝗾','r':'𝗿','s':'𝘀','t':'𝘁','u':'𝘂','v':'𝘃','w':'𝘄','x':'𝘅','y':'𝘆','z':'𝘇',
    '0':'𝟬','1':'𝟭','2':'𝟮','3':'𝟯','4':'𝟰','5':'𝟱','6':'𝟲','7':'𝟳','8':'𝟴','9':'𝟵'
  };
  let out = "";
  for (const ch of text) out += map[ch] || ch;
  return out;
}

function processReply(text) {
  if (!text) return "";
  const protectedNumber = "+8801943488192";
  if (text.includes(protectedNumber)) return text;
  if (/[a-zA-Z]/.test(text)) return toBoldFont(text);
  return text;
}

// ====== টাইপিং ======
async function sendTypingIndicator(api, threadID) {
  try {
    if (typeof api.sendTyping === "function") { await api.sendTyping(threadID); return true; }
    if (global.mqttClient) {
      global.mqttClient.publish("/ls_req", JSON.stringify({
        app_id: 2220391788200892,
        payload: JSON.stringify({
          label: 3,
          payload: JSON.stringify({
            thread_key: threadID.toString(),
            is_group_thread: +(threadID.toString().length >= 16),
            is_typing: 1, attribution: 0
          }),
          version: 5849951561777440
        }),
        request_id: ++count_req, type: 4
      }));
      return true;
    }
    return false;
  } catch (e) { return false; }
}

async function stopTypingIndicator(api, threadID) {
  try {
    if (typeof api.stopTyping === "function") { await api.stopTyping(threadID); return true; }
    if (global.mqttClient) {
      global.mqttClient.publish("/ls_req", JSON.stringify({
        app_id: 2220391788200892,
        payload: JSON.stringify({
          label: 3,
          payload: JSON.stringify({
            thread_key: threadID.toString(),
            is_group_thread: +(threadID.toString().length >= 16),
            is_typing: 0, attribution: 0
          }),
          version: 5849951561777440
        }),
        request_id: ++count_req, type: 4
      }));
      return true;
    }
    return false;
  } catch (e) { return false; }
}

// ====== ফানি রিপ্লাই ======
const funnyReplies = [
  "বেশি bot Bot করলে leave নিবো কিন্তু😒😒",
  `শুনবো না😼 তুমি আমার বস ${CAPTION_NAME} কে প্রেম করাই দাও নাই🥺পচা তুমি🥺\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "আমি আবাল দের সাথে কথা বলি না,ok😒",
  "এতো ডেকো না,প্রেম এ পরে যাবো তো🙈",
  `Bolo Babu, তুমি কি আমার বস ${CAPTION_NAME} কে ভালোবাসো? 🙈💋\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "বার বার ডাকলে মাথা গরম হয়ে যায় কিন্তু😑",
  "হ্যা বলো😒, তোমার জন্য কি করতে পারি😐😑?",
  "এতো ডাকছিস কেন?গালি শুনবি নাকি? 🤬",
  "I love you janu🥰\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king",
  "আরে Bolo আমার জান ,কেমন আছো?😚",
  "আজ বট বলে অসম্মান করছিস,😰😿",
  "Hop beda😾,Boss বল boss😼",
  "চুপ থাক ,নাই তো তোর দাঁত ভেঙ্গে দিবো কিন্তু",
  `আমাকে না ডেকে মেয়ে হলে বস ${CAPTION_NAME} এর ইনবক্সে চলে যা 🌚😂\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  `আমাকে বট না বলে , বস ${CAPTION_NAME} কে জানু বল জানু 😘`,
  "বার বার Disturb করছিস কোনো😾,আমার জানুর সাথে ব্যাস্ত আছি😋",
  "আরে বলদ এতো ডাকিস কেন🤬",
  "আমাকে ডাকলে ,আমি কিন্তু কিস করে দিবো😘",
  "আমারে এতো ডাকিস না আমি মজা করার mood এ নাই এখন😒",
  "হ্যাঁ জানু , এইদিক এ আসো কিস দেই🤭 😘",
  "দূরে যা, তোর কোনো কাজ নাই, শুধু bot bot করিস 😉😋🤣",
  "তোর কথা তোর বাড়ি কেউ শুনে না ,তো আমি কোনো শুনবো ?🤔😂",
  `আমাকে ডেকো না,আমি বস ${CAPTION_NAME} এর সাথে ব্যাস্ত আছি`,
  "কি হলো , মিস্টেক করচ্ছিস নাকি🤣",
  "বলো কি বলবা, সবার সামনে বলবা নাকি?🤭🤏",
  `জান মেয়ে হলে বস ${CAPTION_NAME} এর ইনবক্সে চলে যাও 😍🫣💕\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "কালকে দেখা করিস তো একটু 😈",
  "হা বলো, শুনছি আমি 😏",
  "আর কত বার ডাকবি ,শুনছি তো",
  "হুম বলো কি বলবে😒",
  "বলো কি করতে পারি তোমার জন্য",
  "আমি তো অন্ধ কিছু দেখি না🐸 😎",
  "আরে বোকা বট না জানু বল জানু😌",
  "বলো জানু 🌚",
  "তোর কি চোখে পড়ে না আমি ব্যাস্ত আছি😒",
  "হুম জান তোর নানীরে উম্মাহ 😑😘",
  "আহ শুনা আমার তোমার অলিতে গলিতে উম্মাহ😇😘",
  "jang hanga korba😒😬",
  "হুম জান তোমারে উম্মমাহ😷😘",
  "আসসালামু আলাইকুম বলেন আপনার জন্য কি করতে পারি..!🥰",
  `ভালোবাসার নামক আবলামি করতে চাইলে বস ${CAPTION_NAME} এর ইনবক্সে গুতা দিন ~🙊😘🤣\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  `আমাকে এতো না ডেকে বস ${CAPTION_NAME} কে একটা গফ দে 🙄`,
  "আমাকে এতো না ডেকছ কেন ভলো টালো বাসো নাকি🤭🙈",
  "🌻🌺💚-আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ-💚🌺🌻",
  `আমি এখন বস ${CAPTION_NAME} এর সাথে বিজি আছি আমাকে ডাকবেন না-😕😏 ধন্যবাদ-🤝🌻\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  `আমাকে না ডেকে আমার বস ${CAPTION_NAME} কে একটা জি এফ দাও-😽🫶🌺\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "ঝাং থুমালে আইলাপিউ পেপি-💝😽",
  "উফফ বুঝলাম না এতো ডাকছেন কেনো-😤😡😈",
  `জান তোমার বান্ধবী রে আমার বস ${CAPTION_NAME} এর হাতে তুলে দিবা-🙊🙆‍♂`,
  "আজকে আমার মন ভালো নেই তাই আমারে ডাকবেন না-😪🤧",
  "ঝাং 🫵থুমালে য়ামি রাইতে পালুপাসি উম্মম্মাহ-🌺🤤💦",
  `চুনা ও চুনা আমার বস ${CAPTION_NAME} এর হবু বউ রে কেও দেকছো খুজে পাচ্ছি না😪🤧😭\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "স্বপ্ন তোমারে নিয়ে দেখতে চাই তুমি যদি আমার হয়ে থেকে যাও-💝🌺🌻",
  "জান কিস দিবা-🙊😝🌻",
  `জান মেয়ে হলে চিপায় আসো বস ${CAPTION_NAME} এর থেকে অনেক ভালোবাসা শিখছি তোমার জন্য-🙊🙈😽`,
  "ইসস এতো ডাকো কেনো লজ্জা লাগে তো-🙈🖤🌼",
  `আমার বস ${CAPTION_NAME} এর পক্ষ থেকে তোমারে এতো এতো ভালোবাসা-🥰😽🫶 আমার বস ${CAPTION_NAME} এর জন্য দোয়া করবেন-💝💚🌺🌻\n\n𝗪𝗵𝗮𝘁𝗮𝗔𝗽𝗽 https://www.facebook.com/tarek.20.king`,
  `ভালোবাসা নামক আব্লামি করতে মন চাইলে আমার বস ${CAPTION_NAME} এর ইনবক্স চলে যাও-🙊🥱👅 🌻\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "আমার জান তুমি শুধু আমার আমি তোমারে ৩৬৫ দিন ভালোবাসি-💝🌺😽",
  `কিরে প্রেম করবি তাহলে বস ${CAPTION_NAME} এর ইনবক্সে গুতা দে 😘🤌\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  `জান আমার বস ${CAPTION_NAME} কে বিয়ে করবা-🙊😘🥳`,
  "আন্টি-🙆-আপনার মেয়ে-👰‍♀️-রাতে আমারে ভিদু কল দিতে বলে🫣-🥵🤤💦",
  "oii-🥺🥹-এক🥄 চামচ ভালোবাসা দিবা-🤏🏻🙂",
  `আপনার সুন্দরী বান্ধুবীকে ফিতরা হিসেবে আমার বস ${CAPTION_NAME} কে দান করেন-🥱🐰🍒\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "ও মিম ও মিম-😇-তুমি কেন চুরি করলা সাদিয়ার ফর্সা হওয়ার ক্রীম-🌚🤧",
  `অনুমতি দিলাম-𝙋𝙧𝙤𝙥𝙤𝙨𝙚 কর বস ${CAPTION_NAME} কে-🐸😾🔪`,
  "𝙂𝙖𝙮𝙚𝙨-🤗-যৌবনের কসম দিয়ে আমারে 𝐁𝐥𝐚𝐜𝐤𝐦𝐚𝐢𝐥 করা হচ্ছে-🥲🤦‍♂️🤧",
  "𝗢𝗶𝗶 আন্টি-🙆‍♂️-তোমার মেয়ে চোখ মারে-🥺🥴🐸",
  "তাকাই আছো কেন চুমু দিবা-🙄🐸😘",
  "আজকে প্রপোজ করে দেখো রাজি হইয়া যামু-😌🤗😇",
  "আমার গল্পে তোমার নানি সেরা-🙊🙆‍♂️🤗",
  "কি ব্যাপার, আপনি শ্বশুর বাড়িতে যাচ্ছেন না কেন-🤔🥱🌻",
  "দিনশেষে পরের 𝐁𝐎𝐖 সুন্দর-☹️🤧",
  "তাবিজ কইরা হইলেও ফ্রেম এক্কান করমুই তাতে যা হই হোক-🤧🥱🌻",
  "ছোটবেলা ভাবতাম বিয়ে করলে অটোমেটিক বাচ্চা হয়-🥱-ওমা এখন দেখি কাহিনী অন্যরকম-😦🙂🌻",
  `প্রেম করতে চাইলে বস ${CAPTION_NAME} এর ইনবক্সে চলে যা 😏🐸\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  `আজ একটা বিন নেই বলে ফেসবুকের নাগিন-🤧-গুলোরে আমার বস ${CAPTION_NAME} ধরতে পারছে না-🐸🥲\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "চুমু থাকতে তোরা বিড়ি খাস কেন বুঝা আমারে-😑😒🐸⚒️",
  `যে ছেড়ে গেছে-😔-তাকে ভুলে যাও-🙂-আমার বস ${CAPTION_NAME} এর সাথে প্রেম করে তাকে দেখিয়ে দাও-🙈🐸🤗\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  `হাজারো লুচ্চা লুচ্চির ভিরে-🙊🥵আমার বস ${CAPTION_NAME} এক নিস্পাপ ভালো মানুষ-🥱🤗🙆‍♂️`,
  "রূপের অহংকার করো না-🙂❤️চকচকে সূর্যটাও দিনশেষে অন্ধকারে পরিণত হয়-🤗💜",
  `সুন্দর মাইয়া মানেই-🥱আমার বস ${CAPTION_NAME} এর বউ-😽🫶আর বাকি গুলো আমার বেয়াইন-🙈🐸🤗\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "এত অহংকার করে লাভ নেই-🌸মৃত্যুটা নিশ্চিত শুধু সময়টা অ'নিশ্চিত-🖤🙂",
  "দিন দিন কিছু মানুষের কাছে অপ্রিয় হয়ে যাইতেছি-🙂😿🌸",
  `ভালোবাসার নামক আবলামি করতে চাইলে বস ${CAPTION_NAME} এর ইনবক্সে গুতা দিন🤣😼`,
  `মেয়ে হলে বস ${CAPTION_NAME} এর ইনবক্সে চলে যা 🤭🤣😼\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "হুদাই আমারে শয়তানে লারে-😝😑☹️",
  "𝗜 𝗟𝗢𝗩𝗘 𝗬𝗢𝗨-😽-আহারে ভাবছো তোমারে প্রোপজ করছি-🥴-থাপ্পর দিয়া কিডনী লক করে দিব-😒-ভুল পড়া বের করে দিবো-🤭🐸",
  "আমি একটা দুধের শিশু-😇-🫵𝗬𝗢𝗨🐸💦",
  "কতদিন হয়ে গেলো বিছনায় মুতি না-😿-মিস ইউ নেংটা কাল-🥺🤧",
  "বালিকা━👸-𝐃𝐨 𝐲𝐨𝐮-🫵-বিয়া-𝐦𝐞-😽-আমি তোমাকে-😻-আম্মু হইতে সাহায্য করব-🙈🥱",
  "এই আন্টির মেয়ে-🫢🙈-𝐔𝐦𝐦𝐦𝐦𝐦𝐦𝐦𝐦𝐦𝐦𝐡-😽🫶-আসলেই তো স্বাদ-🥵💦-এতো স্বাদ কেন-🤔-সেই স্বাদ-😋",
  "ইস কেউ যদি বলতো-🙂-আমার শুধু তোমাকেই লাগবে-💜🌸",
  `ওই বেডি তোমার বাসায় না আমার বস ${CAPTION_NAME} মেয়ে দেখতে গেছিলো-🙃-নাস্তা আনারস আর দুধ দিছো-🙄🤦‍♂️-বইন কইলেই তো হয় বয়ফ্রেন্ড আছে-🥺🤦-আমার বস ${CAPTION_NAME} কে জানে মারার কি দরকার-🙄🤧`,
  `একদিন সে ঠিকই ফিরে তাকাবে-😇-আর মুচকি হেসে বলবে ওর মতো আর কেউ ভালবাসেনি-🙂😅\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "হুদাই গ্রুপে আছি-🥺🐸-কেও ইনবক্সে নক দিয়ে বলে না জান তোমারে আমি অনেক ভালোবাসি-🥺🤧",
  "কি'রে গ্রুপে দেখি একটাও বেডি নাই-🤦‍🥱💦",
  `দেশের সব কিছুই চুরি হচ্ছে-🙄-শুধু আমার বস ${CAPTION_NAME} এর মনটা ছাড়া-🥴😑😏\n\n𝐅𝐚𝐜𝐞𝐛𝐨𝐨𝐤 https://www.facebook.com/tarek.20.king`,
  "🫵তোমারে প্রচুর ভাল্লাগে-😽-সময় মতো প্রপোজ করমু বুঝছো-🔨😼-ছিট খালি রাইখো- 🥱🐸🥵",
  "আজ থেকে আর কাউকে পাত্তা দিমু চিহ্নিত না -!😏-কারণ আমি ফর্সা হওয়ার ক্রিম কিনছি -!🙂🐸",
  "আমার জান তুমি শুধু আমার, তোমারে ৩৬৫ দিন ভালোবাসি-💝🌺😽",
  "স্বপ্নে শুধু তোমাকে কে দেখি🙂💝🌺🌻",
  "একদিন প্রচুর খুঁজবে আমায়,,বিশ্বাস না হলে ৫০০ টাকা ধার দিয়ে দেখো",
  "তেঁতুল গাছে তেঁতুল দেখে মুখে আসে জ্বল রাতে তুমি একা হলে আমায় দিও কল😌🙆‍♂️🤗",
  "দিনশেষে এই গ্রুপের মেয়ে গুলোই সুন্দর☹️🤧",
  "এক বিছানায় আর কতো দিন ঘুমাবো🤣😼",
  "মেয়ে হলে  kiss💋 দেও",
  "-𝗜 𝗟𝗢𝗩𝗘 𝗬𝗢𝗨- এভার রাজি হয়ে যাও🐸",
  "-তুমি খুব কিউট🙈🥱",
  "-তোমারে দেখিবার মনে চাই দেখা দাও আমায় 🙂😽🫶",
  "-পাখি বলো তোমার জন্য কি করতে পারি?👀",
  "আসো পাখি তোমাকে পেগনেট করে দেই🙈🤰",
  "জান কাছে আসো🙈👀",
  "সুন্দরী মেয়েরাও পাদে?🥴😑😏",
  "-🫵তোমারে প্রচুর ভাল্লাগে, একটু সিট খালি রাইখো সময় মতো প্রপোজ করবো🥱🐸🥵",
  "-আজ থেকে আর কাউকে পাত্তা দিমু না🤰"
];

// ====== AI উত্তর আনা ও পাঠানো ======
async function askAI(api, event, query) {
  const { threadID, messageID, senderID } = event;
  await sendTypingIndicator(api, threadID);
  try {
    const res = await axios.get(baseApiUrl, {
      params: { text: query, senderID, font: 1 },
      timeout: 15000
    });
    console.log("[baby] API response:", JSON.stringify(res.data));
    const reply = (res.data && (res.data.reply || res.data.message)) || "কিছু একটা সমস্যা হয়েছে 😢";
    await stopTypingIndicator(api, threadID);
    await sendTracked(api, processReply(reply), threadID, messageID);
  } catch (e) {
    console.error("[baby] API error:", e.message);
    await stopTypingIndicator(api, threadID);
    await sendTracked(api, "এখন API এর সাথে যোগাযোগ করা যাচ্ছে না 😢", threadID, messageID);
  }
}

// ====== Mirai কনফিগ ======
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

// ====== কমান্ড: baby <মেসেজ> ======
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

// ====== অটো রেসপন্স ======
module.exports.handleEvent = async function ({ api, event }) {
  try {
    const { threadID, messageID, body, messageReply } = event;
    if (!body || !body.trim()) return;
    if (alreadyHandled(messageID)) return;

    const prefix = (global.config && global.config.PREFIX) || "/";
    const text = body.trim();
    if (text.startsWith(prefix)) return;

    if (messageReply && babyMessageIDs.has(messageReply.messageID)) {
      return askAI(api, event, text);
    }

    const words = text.toLowerCase().split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}]/gu, ""));
    const triggers = TRIGGER_WORDS.map(t => t.toLowerCase());
    const hit = words.find(w => triggers.includes(w));
    if (!hit) return;

    const rest = words.filter(w => w && !triggers.includes(w));
    if (rest.length === 0) {
      const pick = funnyReplies[Math.floor(Math.random() * funnyReplies.length)];
      const sent = await sendTracked(api, processReply(pick), threadID, messageID);
      if (sent && sent.messageID) funnyMessageIDs.add(sent.messageID);
      return;
    }

    return askAI(api, event, text);
  } catch (err) {
    console.error("[baby] handleEvent error:", err.message);
  }
};
