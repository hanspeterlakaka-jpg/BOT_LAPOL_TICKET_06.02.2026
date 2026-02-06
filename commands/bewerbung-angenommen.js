const {
    SlashCommandBuilder,
    EmbedBuilder,
    MessageFlags,
} = require("discord.js");

const isAdmin = require("../utils/adminza2");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("bewerbung-angenommen")
        .setDescription("Amtliche Mitteilung – Bewerbung angenommen")
        .addUserOption(option =>
            option
                .setName("bewerber")
                .setDescription("Bewerber pingen")
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("status")
                .setDescription("Status-Rolle (z. B. Angenommen)")
                .setRequired(false)
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Verarbeitung
        if (interaction.deferred || interaction.replied) return;

        // 🔒 Rechte prüfen (ephemeral)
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
        const statusRole = interaction.options.getRole("status");

        // 📜 Embed
        const embed = new EmbedBuilder()
            .setTitle("✅ Amtliche Mitteilung – Annahme der Bewerbung")
            .setColor("Green")
            .setDescription(
`Sehr geehrte Bewerberin, sehr geehrter Bewerber,

vielen Dank für Ihre Bewerbung und Ihr Interesse an der ausgeschriebenen Position in unserer Behörde.

Nach sorgfältiger Prüfung Ihrer Unterlagen möchten wir Sie gerne zu einem persönlichen Bewerbungsgespräch einladen, um Sie näher kennenzulernen und mehr über Ihre beruflichen Erfahrungen sowie Ihre Motivation für die Position zu erfahren.

Bitte teilen Sie uns zeitnah mit, wann Sie für das Gespräch verfügbar sind, damit wir einen passenden Termin vereinbaren können. Wir bemühen uns, Ihren Wünschen bestmöglich entgegenzukommen.

Um das weitere Vorgehen möglichst reibungslos zu gestalten, bitten wir Sie, uns einen Termin für ein persönliches Gespräch mitzuteilen, damit wir die nächsten Schritte besprechen können.

Ihr Ansprechpartner für die weitere Kommunikation ist:  **${interaction.user}** . Sollten Sie Fragen haben, zögern Sie bitte nicht, sich an uns zu wenden.

Wir freuen uns darauf, Sie persönlich kennenzulernen und mehr über Ihre Fähigkeiten zu erfahren, zudem gratulieren wir Ihnen zum erfolgreichen Abschluss dieses Verfahrensabschnitts.

Mit freundlichen Grüßen  

**${interaction.user}**  
Dezernat Zentrale Aufgaben 2  
Personalwesen`
            )
            .setFooter({ text: "Amtliche Mitteilung – ohne Unterschrift gültig" })
            .setTimestamp();

        // 📢 Öffentliche Ausgabe
        await interaction.editReply({
            content: `${bewerber}${statusRole ? ` ${statusRole}` : ""}`,
            embeds: [embed],
        });
    },
};
