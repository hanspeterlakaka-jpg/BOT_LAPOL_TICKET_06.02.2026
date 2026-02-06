const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType
} = require("discord.js");

/* 🔧 SUPPORT-ROLLEN */
const SUPPORT_ROLES = [
  "1469118856906936341"
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket-lock")
    .setDescription("Sperrt dieses Ticket und öffnet einen internen Support-Thread"),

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

    // ✅ Interaction deferen, um Zeit für alle Operationen zu haben
    await interaction.deferReply({ ephemeral: false });

    // 👤 Ticket-Ersteller aus Topic
    const ownerId = channel.topic?.match(/owner=(\d+)/)?.[1];

    // 🔒 Ticket-Ersteller komplett sperren
    if (ownerId) {
      await channel.permissionOverwrites.edit(ownerId, {
        ViewChannel: false,
        SendMessages: false,
        AddReactions: false
      });
    }

    // 🔒 @everyone blockieren
    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
      ViewChannel: false,
      SendMessages: false,
      AddReactions: false
    });

    // ✅ Support-Rollen Zugriff geben
    for (const roleId of SUPPORT_ROLES) {
      await channel.permissionOverwrites.edit(roleId, {
        ViewChannel: true,
        SendMessages: true,
        AddReactions: true
      });
    }

    // 🧵 Privaten Support-Thread erstellen
    const supportThread = await channel.threads.create({
      name: "👮 Bemerkungen – Intern",
      type: ChannelType.PrivateThread,
      autoArchiveDuration: 1440,
      reason: "Ticket gesperrt – interne Abstimmung"
    });

    // ➕ Support-Mitglieder in Thread holen
    for (const roleId of SUPPORT_ROLES) {
      const role = interaction.guild.roles.cache.get(roleId);
      if (!role) continue;

      for (const m of role.members.values()) {
        await supportThread.members.add(m.id).catch(() => {});
      }
    }

    // 📢 Öffentliche Info im Ticket
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("🔒 Ticket gesperrt")
      .setDescription(
        "Dieses Ticket wurde **gesperrt**.\n\n" +
        "🛑 **Der Ticket-Ersteller kann nicht mehr schreiben**\n" +
        "🧵 **Interner Support-Thread wurde erstellt**\n" +
        "👮 **Nur Support hat Zugriff**"
      )
      .setFooter({ text: "Landespolizei Düsseldorf" })
      .setTimestamp();

    // ❗ Interaction am Ende beantworten
    await interaction.editReply({ embeds: [embed] });
  }
};
