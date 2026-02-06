const {
    SlashCommandBuilder,
    EmbedBuilder,
    MessageFlags
} = require("discord.js");

const isAdmin = require("../utils/adminza2");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ticket-add")
        .setDescription("Fügt einen User oder eine Rolle zum Ticket hinzu")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User zum Ticket hinzufügen")
        )
        .addRoleOption(option =>
            option
                .setName("rolle")
                .setDescription("Rolle zum Ticket hinzufügen")
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Verarbeitung
        if (interaction.deferred || interaction.replied) return;

        // ⏱️ Interaction sicher deferen
        try {
            await interaction.deferReply({ ephemeral: true });
        } catch {
            return;
        }

        // 🔒 Rechte prüfen
        if (!isAdmin(interaction.member)) {
            return interaction.editReply("❌ Keine Rechte.");
        }

        // 📥 Optionen
        const user = interaction.options.getUser("user");
        const role = interaction.options.getRole("rolle");

        if (!user && !role) {
            return interaction.editReply("❌ Bitte einen User oder eine Rolle angeben.");
        }

        try {
            // 👤 User hinzufügen
            if (user) {
                await interaction.channel.permissionOverwrites.edit(user.id, {
                    ViewChannel: true,
                    SendMessages: true,
                });
            }

            // 🏷️ Rolle hinzufügen
            if (role) {
                await interaction.channel.permissionOverwrites.edit(role.id, {
                    ViewChannel: true,
                    SendMessages: true,
                });
            }

            // 📢 Embed im Ticket senden
            const embed = new EmbedBuilder()
        .setTitle("Zugriff hinzugefügt")
        .setDescription(
          user
            ? `👤 ${user} wurde dem Ticket hinzugefügt.`
            : `👥 Die Rolle **${role.name}** wurde dem Ticket hinzugefügt.`
        )
        .setColor("Green")
        .setFooter({ text: "Landespolizei Düsseldorf" })
        .setThumbnail(interaction.client.user.displayAvatarURL())
        .setTimestamp();

            await interaction.channel.send({ embeds: [embed] });

            // ✅ Antwort an den Command-User
            await interaction.editReply("✅ Erfolgreich hinzugefügt.");

        } catch (error) {
            console.error("ticket-add Fehler:", error);

            if (interaction.deferred || interaction.replied) {
                await interaction.editReply("❌ Fehler beim Hinzufügen.");
            }
        }
    },
};
