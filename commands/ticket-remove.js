const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require("discord.js");
const isTeam = require("../utils/adminza2");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket-remove")
    .setDescription("Entfernt einen User oder eine Rolle aus dem Ticket")
    .addUserOption(option =>
      option.setName("user").setDescription("User entfernen").setRequired(false)
    )
    .addRoleOption(option =>
      option.setName("rolle").setDescription("Rolle entfernen").setRequired(false)
    ),

  async execute(interaction) {
    const channel = interaction.channel;
    const user = interaction.options.getUser("user");
    const role = interaction.options.getRole("rolle");

    // ✅ Interaction deferen, um lange Operationen zu erlauben
    await interaction.deferReply({ ephemeral: true });

    // 🔒 Rechte prüfen
    if (!isTeam(interaction.member)) {
      return interaction.editReply({ content: "❌ Keine Berechtigung." });
    }

    // ❗ Mindestens eins muss angegeben werden
    if (!user && !role) {
      return interaction.editReply({ content: "❌ Bitte gib **einen User oder eine Rolle** an." });
    }

    // 👤 Ticket-Ersteller schützen
    const ownerId = channel.topic?.match(/owner=(\d+)/)?.[1];
    if (user && user.id === ownerId) {
      return interaction.editReply({ content: "❌ Der Ticket-Ersteller kann nicht entfernt werden." });
    }

    try {
      // -------------------
      // USER REMOVEN
      // -------------------
      if (user) {
        // User im Channel unsichtbar machen
        await channel.permissionOverwrites.edit(user.id, {
          ViewChannel: false,
          SendMessages: false,
          AddReactions: false
        });

        // User aus allen Threads entfernen
        channel.threads.cache.forEach(async (thread) => {
          if (thread.members.cache.has(user.id)) {
            await thread.members.remove(user.id).catch(() => {});
          }
        });
      }

      // -------------------
      // ROLLE REMOVEN
      // -------------------
      if (role) {
        // Rolle aus Channel Overwrites löschen
        if (channel.permissionOverwrites.cache.has(role.id)) {
          await channel.permissionOverwrites.delete(role.id);
        }

        // Optional: Mitglieder der Rolle aus Threads entfernen
        for (const member of role.members.values()) {
          channel.threads.cache.forEach(async (thread) => {
            if (thread.members.cache.has(member.id)) {
              await thread.members.remove(member.id).catch(() => {});
            }
          });
        }
      }

      // -------------------
      // Embed im Ticket posten
      // -------------------
      const embed = new EmbedBuilder()
        .setTitle("➖ Zugriff entfernt")
        .setDescription(
          user
            ? `👤 ${user} wurde aus dem Ticket entfernt.`
            : `👥 Die Rolle **${role.name}** wurde aus dem Ticket entfernt.`
        )
        .setColor("Red")
        .setFooter({ text: "Landespolizei Düsseldorf" })
        .setThumbnail(interaction.client.user.displayAvatarURL())
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      // -------------------
      // Ephemere Bestätigung
      // -------------------
      await interaction.editReply({ content: "✅ Zugriff erfolgreich entfernt." });

    } catch (err) {
      console.error("ticket-remove Fehler:", err);
      await interaction.editReply({ content: "❌ Fehler beim Entfernen der Berechtigung." });
    }
  }
};
