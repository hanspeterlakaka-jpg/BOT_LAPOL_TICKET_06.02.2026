const {
    SlashCommandBuilder,
    EmbedBuilder,
} = require("discord.js");

const isAdmin = require("../utils/admin");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("bewerbung-geschlossen")
        .setDescription("Amtliche Mitteilung – Bewerbungsfenster geschlossen")
        .addStringOption(option =>
            option
                .setName("text")
                .setDescription("Begründung / Informationstext")
                .setRequired(true)
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Verarbeitung
        if (interaction.deferred || interaction.replied) return;

        // 🔒 Rechte prüfen (ephemeral, sofort)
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
            .setTitle("🔴 Amtliche Mitteilung – Bewerbungsfenster geschlossen")
            .setDescription(text)
            .setColor("Red")
            .setFooter({ text: "Landespolizei Düsseldorf" })
            .setTimestamp();

        // 📢 Öffentlich ausgeben
        await interaction.editReply({
            embeds: [embed],
        });
    },
};
