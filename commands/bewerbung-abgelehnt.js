const {
    SlashCommandBuilder,
    EmbedBuilder,
    MessageFlags,
} = require("discord.js");

const isAdmin = require("../utils/adminza2");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("bewerbung-abgelehnt")
        .setDescription("Amtliche Mitteilung – Bewerbung abgelehnt")
        .addUserOption(option =>
            option
                .setName("bewerber")
                .setDescription("Bewerber pingen")
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("status")
                .setDescription("Status-Rolle (z. B. Abgelehnt)")
                .setRequired(false)
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Verarbeitung
        if (interaction.deferred || interaction.replied) return;

        // 🔒 Rechte prüfen (sofort, ephemeral)
        if (!isAdmin(interaction.member)) {
            return interaction.reply({
                content: "❌ Keine Berechtigung.",
                ephemeral: true,
            });
        }

        // ⏱️ Öffentlich antworten → deferReply OHNE ephemeral
        try {
            await interaction.deferReply();
        } catch {
            return;
        }

        const bewerber = interaction.options.getUser("bewerber");
        const statusRole = interaction.options.getRole("status");

        // 📜 Embed erstellen
        const embed = new EmbedBuilder()
            .setTitle("❌ Amtliche Mitteilung – Ablehnung der Bewerbung")
            .setColor("Red")
            .setDescription(
`Sehr geehrte Bewerberin, sehr geehrter Bewerber,

nach sorgfältiger Prüfung Ihrer Bewerbungsunterlagen müssen wir Ihnen mitteilen, dass Ihre Bewerbung für den Polizeivollzugsdienst leider nicht berücksichtigt werden kann.

Die Entscheidung erfolgte unter Beachtung der geltenden Auswahlkriterien sowie der internen Vorgaben. Wir bitten um Verständnis, dass aus verwaltungsrechtlichen Gründen keine weitergehenden Auskünfte zum Entscheidungsprozess erteilt werden können.

Wir danken Ihnen für Ihr Interesse an der Landespolizei Nordrhein-Westfalen und wünschen Ihnen für Ihren weiteren beruflichen Werdegang alles Gute.

Mit freundlichen Grüßen  

**${interaction.user}**  
Dezernat Zentrale Aufgaben 2  
Personalwesen`
            )
            .setFooter({ text: "Amtliche Mitteilung – ohne Unterschrift gültig" })
            .setTimestamp();

        // 📢 Öffentliche Antwort
        await interaction.editReply({
            content: `${bewerber}${statusRole ? ` ${statusRole}` : ""}`,
            embeds: [embed],
        });
    },
};
