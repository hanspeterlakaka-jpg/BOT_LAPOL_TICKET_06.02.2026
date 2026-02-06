const {
    SlashCommandBuilder,
    EmbedBuilder,
} = require("discord.js");

const isAdmin = require("../utils/adminza2");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("bewerbung-in-bearbeitung")
        .setDescription("Amtliche Mitteilung – Bewerbung in Bearbeitung")
        .addUserOption(option =>
            option
                .setName("bewerber")
                .setDescription("Bewerber pingen")
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("rolle")
                .setDescription("Optionale Rolle (z. B. In Bearbeitung)")
                .setRequired(false)
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Verarbeitung
        if (interaction.deferred || interaction.replied) return;

        // 🔒 Rechte prüfen (ephemeral, sofort)
        if (!isAdmin(interaction.member)) {
            return interaction.reply({
                content: "❌ Keine Berechtigung.",
                ephemeral: true,
            });
        }

        // ⏱️ Öffentliche Antwort vorbereiten
        try {
            await interaction.deferReply();
        } catch {
            return;
        }

        const bewerber = interaction.options.getUser("bewerber");
        const rolle = interaction.options.getRole("rolle");

        // 📜 Embed erstellen
        const embed = new EmbedBuilder()
            .setTitle("🕒 Amtliche Mitteilung – Bewerbung in Bearbeitung")
            .setColor("Yellow")
            .setDescription(
`Sehr geehrte Bewerberin, sehr geehrter Bewerber,

Ihre Bewerbung befindet sich derzeit in der laufenden Bearbeitung durch die zuständige Organisationseinheit der **Landespolizei Nordrhein-Westfalen**.

Die Prüfung erfolgt gemäß den geltenden verwaltungsinternen Richtlinien. Bitte sehen Sie während dieser Phase von Rückfragen ab, sofern keine gesonderte Aufforderung erfolgt.

Über den weiteren Verlauf werden Sie rechtzeitig informiert.

Mit freundlichen Grüßen  

**${interaction.user}**  
Dezernat Zentrale Aufgaben 2  
Personalwesen`
            )
            .setFooter({ text: "Amtliche Mitteilung – ohne Unterschrift gültig" })
            .setTimestamp();

        // 📢 Öffentliche Ausgabe
        await interaction.editReply({
            content: `${bewerber}${rolle ? ` ${rolle}` : ""}`,
            embeds: [embed],
        });
    },
};
