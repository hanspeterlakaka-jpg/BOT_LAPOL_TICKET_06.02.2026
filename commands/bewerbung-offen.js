const {
    SlashCommandBuilder,
    EmbedBuilder,
} = require("discord.js");

const isAdmin = require("../utils/admin");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("bewerbung-offen")
        .setDescription("Amtliche Mitteilung – Bewerbungsfenster geöffnet")
        .addStringOption(option =>
            option
                .setName("text")
                .setDescription("Informationstext zum Bewerbungsstart")
                .setRequired(true)
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Verarbeitung
        if (interaction.deferred || interaction.replied) return;

        // 🔒 Rechte prüfen (ephemeral)
        if (!isAdmin(interaction.member)) {
            return interaction.reply({
                content: "❌ Keine Rechte.",
                ephemeral: true,
            });
        }

        // ⏱️ Öffentliche Antwort vorbereiten
        try {
            await interaction.deferReply();
        } catch {
            return;
        }

        const text = interaction.options.getString("text");

        // 📜 Embed erstellen
        const embed = new EmbedBuilder()
            .setTitle("🟢 Amtliche Mitteilung – Bewerbungsfenster geöffnet")
            .setDescription(text)
            .setColor("Green")
            .setFooter({ text: "Landespolizei Düsseldorf" })
            .setTimestamp();

        // 📢 Öffentlich ausgeben
        await interaction.editReply({
            embeds: [embed],
        });
    },
};
