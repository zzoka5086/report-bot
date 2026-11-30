const express = require("express");
const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");

const TOKEN = process.env.TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const API_KEY = process.env.API_KEY;
const PORT = process.env.PORT || 3000;

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.login(TOKEN);

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("ok");
});

app.post("/report", async (req, res) => {
  if (req.headers["x-api-key"] !== API_KEY) {
    return res.sendStatus(401);
  }

  try {
    const r = req.body;

    const channel = await client.channels.fetch(CHANNEL_ID);

    const embed = new EmbedBuilder()
      .setTitle("بلاغ جديد")
      .setColor(0xffffff)
      .addFields(
        { name: "المبلغ", value: `${r.reporterName} (${r.reporterId})`, inline: true },
        { name: "المبلغ عنه", value: `${r.targetName} (${r.targetId})`, inline: true },
        { name: "السبب", value: String(r.reason || "غير محدد") },
        { name: "التفاصيل", value: String(r.details || "لا يوجد") }
      )
      .setTimestamp();

    await channel.send({ embeds: [embed] });

    res.sendStatus(200);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});