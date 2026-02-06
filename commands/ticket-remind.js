const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType
} = require("discord.js");

const isTeam = require("../utils/adminza2");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket-remind")
    .setDescription("Erstellt eine interne Ticket-Erinnerung")
    .addIntegerOption(option =>
      option
        .setName("minuten")
        .setDescription("Zeit bis zur Erinnerung (in Minuten)")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {

    // 🔒 Rechte prüfen
    if (!isTeam(interaction.member)) {
      return interaction.reply({
        content: "❌ Keine Berechtigung.",
        ephemeral: true
      });
    }

    const channel = interaction.channel;

    const minutes = interaction.options.getInteger("minuten");

    await interaction.reply({
      content: `⏰ Interne Erinnerung in **${minutes} Minuten** gesetzt.`,
      ephemeral: true
    });

    // ⏱ Reminder-Timer
    setTimeout(async () => {
      try {
        if (!channel || channel.deleted) return;

        // 🔎 Internen Support-Thread suchen
        const supportThread = channel.threads.cache.find(thread =>
          thread.type === ChannelType.PrivateThread &&
          thread.name.toLowerCase().includes("support")
        );

        const embed = new EmbedBuilder()
          .setTitle("⏰ Ticket-Erinnerung")
          .setDescription(
            "⏳ **Interne Erinnerung für dieses Ticket**\n\n" +
            `👮 Erstellt von ${interaction.user}`
          )
          .setColor("Yellow")
          .setFooter({ text: "Landespolizei Düsseldorf" })
          .setThumbnail(interaction.client.user.displayAvatarURL())
          .setTimestamp();

        // 🧵 Nur intern posten
        if (supportThread) {
          await supportThread.send({ embeds: [embed] });
        }

      } catch (err) {
        console.error("ticket-remind Fehler:", err);
      }
    }, minutes * 60 * 1000);
  },
};
