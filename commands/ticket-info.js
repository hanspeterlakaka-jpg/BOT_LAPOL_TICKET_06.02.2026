const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

const ADMIN_ROLE_ID = "1469118856906936341";

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket-info")
    .setDescription("ℹZeigt detaillierte Informationen zu diesem Ticket"),

  async execute(interaction) {
    if (!interaction.guild) {
      return interaction.reply({ content: "❌ Dieser Command kann nur in Servern genutzt werden.", ephemeral: true });
    }

    // 🔒 Admin-Check
    if (!interaction.member.roles.cache.has(ADMIN_ROLE_ID)) {
      return interaction.reply({ content: "❌ Du hast keine Berechtigung für diesen Command.", ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.channel;

    // 👤 Ticket-Ersteller
    const ownerId = channel.topic.match(/owner=(\d+)/)?.[1];
    const ownerText = ownerId ? `<@${ownerId}>` : "❓ Unbekannt";

    // 👮 Bearbeiter
    const claimedId = channel.topic.match(/claimedBy=(\d+)/)?.[1];
    const claimedText = claimedId ? `<@${claimedId}>` : "❌ Nicht übernommen";

    // 📅 Erstellungsdatum
    const createdAt = `<t:${Math.floor(channel.createdTimestamp / 1000)}:F>`;

    // 👥 User mit Zugriff
    const membersWithAccess = channel.permissionOverwrites.cache
      .filter(p => p.type === 1 && p.allow?.has(PermissionFlagsBits.ViewChannel))
      .map(p => `<@${p.id}>`)
      .join(", ") || "Keine";

    const embed = new EmbedBuilder()
      .setColor(0x3498db)
      .setTitle("🎫 Ticket-Informationen")
      .setDescription("**Landespolizei Düsseldorf**\n\nDetaillierte Informationen zu diesem Ticket.")
      .addFields(
        { name: "📛 Ticket-Name", value: `\`${channel.name}\``, inline: true },
        { name: "👤 Ticket-Ersteller", value: ownerText, inline: true },
        { name: "👮 Bearbeiter", value: claimedText, inline: true },
        { name: "🆔 Channel-ID", value: channel.id, inline: false },
        { name: "📅 Erstellt am", value: createdAt, inline: false },
        { name: "👥 Zugriffsberechtigte Nutzer", value: membersWithAccess, inline: false },
        { name: "🔓 Status", value: "🟢 **Offen**", inline: true }
      )
      .setFooter({ text: "Landespolizei Düsseldorf", iconURL: interaction.client.user.displayAvatarURL() })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
