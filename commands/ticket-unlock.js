const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits
} = require("discord.js");

/* 🔧 SUPPORT-ROLLEN */
const SUPPORT_ROLES = [
  "1469118856906936341"
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket-unlock")
    .setDescription("Entsperrt dieses Ticket (nur Support)"),

  async execute(interaction) {
    const channel = interaction.channel;
    const member = interaction.member;


    // 🔒 Rechte prüfen
    if (!member.roles.cache.some(r => SUPPORT_ROLES.includes(r.id))) {
      return interaction.reply({
        content: "❌ Dafür hast du keine Berechtigung.",
        ephemeral: true
      });
    }

    // 👤 Ticket-Ersteller aus Topic
    const ownerId = channel.topic.match(/owner=(\d+)/)?.[1];

    // 🔓 Ticket-Ersteller wieder freigeben
    if (ownerId) {
      await channel.permissionOverwrites.edit(ownerId, {
        ViewChannel: true,
        SendMessages: true,
        AddReactions: true
      });
    }

    // 🔓 @everyone darf wieder schreiben (nur falls vorher gesperrt)
    await channel.permissionOverwrites.edit(
      interaction.guild.roles.everyone,
      {
        SendMessages: true,
        AddReactions: true
      }
    );

    // 🧵 Internen Support-Thread schließen (falls vorhanden)
const internalThread = channel.threads.cache.find(thread =>
  thread.type === ChannelType.PrivateThread &&
  thread.name.toLowerCase().includes("support")
);

if (internalThread) {
  try {
    if (!internalThread.archived) await internalThread.setArchived(true);
    if (!internalThread.locked) await internalThread.setLocked(true);
  } catch (err) {
    console.warn("Thread konnte nicht geändert werden:", err.message);
  }
}


    const embed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("🔓 Ticket entsperrt")
      .setDescription(
        "Dieses Ticket wurde **wieder geöffnet**.\n\n" +
        "✅ **Der Ticket-Ersteller kann wieder schreiben**\n" +
        "🧵 **Interner Support-Thread wurde geschlossen**"
      )
      .setFooter({ text: "Landespolizei Düsseldorf" })
      .setTimestamp();

    // 📢 Öffentlich im Ticket
    await channel.send({ embeds: [embed] });

    // ✅ Ephemere Bestätigung
    await interaction.reply({
      content: "✅ Ticket erfolgreich entsperrt.",
      ephemeral: true
    });
  }
};
