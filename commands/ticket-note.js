const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require("discord.js");
const isTeam = require("../utils/adminza2");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket-note")
    .setDescription("Interne Notiz (nur Support)")
    .addStringOption(option =>
      option.setName("text").setDescription("Notiz für das Support-Team").setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true }); // Interaction deferen

    // 🔒 Rechte prüfen
    if (!isTeam(interaction.member)) {
      return interaction.editReply({ content: "❌ Keine Berechtigung." });
    }

    const channel = interaction.channel;
    const text = interaction.options.getString("text");

    // 🔎 Prüfen, ob der Channel Threads unterstützt
    const supportThread =
      channel.threads?.cache?.find(thread =>
        thread.type === ChannelType.PrivateThread &&
        thread.name.toLowerCase().includes("bemerkungen")
      );

    const embed = new EmbedBuilder()
      .setTitle("📝 Interne Notiz")
      .setDescription(text)
      .setColor("Orange")
      .addFields({
        name: "👮 Verfasst von",
        value: `${interaction.user}`,
        inline: false
      })
      .setFooter({ text: "Interne Support-Notiz" })
      .setTimestamp();

    if (supportThread) {
      await supportThread.send({ embeds: [embed] });
      return interaction.editReply({
        content: "✅ Interne Notiz wurde im Support-Thread gespeichert."
      });
    }

    // ⚠️ Kein Thread vorhanden
    return interaction.editReply({
      content:
        "⚠️ Kein interner Support-Thread gefunden.\n" +
        "➡️ Sperre das Ticket zuerst mit `/ticket-lock`."
    });
  },
};
