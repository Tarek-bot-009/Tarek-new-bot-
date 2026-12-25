
module.exports.config = {
    name: "groupcheck",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Tarek sarker",
    description: "Check group information using Group UID",
    commandCategory: "Box",
    usages: "groupcheck <Group UID>",
    cooldowns: 5,
    dependencies: []
};

module.exports.run = async function ({ api, event, args }) {
    const threadID = args[0];

    if (!threadID || !/^\d+$/.test(threadID)) {
        return api.sendMessage(
            "⚠️ সঠিক Group UID দিন!\n\nউদাহরণ:\n/groupcheck 1389554396490276",
            event.threadID,
            event.messageID
        );
    }

    try {
        const info = await api.getThreadInfo(threadID);

        if (!info) {
            return api.sendMessage(
                "❌ এই Group UID-এর তথ্য পাওয়া যায়নি!",
                event.threadID,
                event.messageID
            );
        }

        const members = info.participantIDs || [];
        const admins = info.adminIDs || [];

        const approval =
            info.approvalMode === true ? "চালু" :
            info.approvalMode === false ? "বন্ধ" : "অজানা";

        const message =
            "╭━━━〔 GROUP CHECK 〕━━━╮\n\n" +
            "📌 গ্রুপের নাম: " + (info.threadName || "অজানা") + "\n" +
            "🆔 Group UID: " + (info.threadID || threadID) + "\n" +
            "👥 মোট মেম্বার: " + members.length + "\n" +
            "👑 মোট অ্যাডমিন: " + admins.length + "\n" +
            "🔐 Approval Mode: " + approval + "\n" +
            "😀 Group Emoji: " + (info.emoji || "অজানা") + "\n" +
            "💬 মোট মেসেজ: " + (info.messageCount ?? "অজানা") + "\n\n" +
            "🔗 Join Link: শুধু UID দিয়ে পাওয়া যায় না।\n\n" +
            "╰━━━━━━━━━━━━━━━━━━╯\n" +
            "Made by: Tarek sarker";

        return api.sendMessage(
            message,
            event.threadID,
            event.messageID
        );

    } catch (error) {
        return api.sendMessage(
            "❌ গ্রুপের তথ্য পাওয়া যায়নি!\n\n" +
            "সম্ভাব্য কারণ:\n" +
            "১. বট ওই গ্রুপে যুক্ত নেই।\n" +
            "২. Facebook API থেকে অ্যাক্সেস পাওয়া যাচ্ছে না।\n" +
            "৩. Group UID ভুল।\n\n" +
            "শুধু UID দিয়ে অন্য গ্রুপের ব্যক্তিগত তথ্য পাওয়া নিশ্চিত নয়।",
            event.threadID,
            event.messageID
        );
    }
};
