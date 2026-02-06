const {
    SlashCommandBuilder,
    EmbedBuilder,
    MessageFlags,
} = require("discord.js");

const isAdmin = require("../utils/adminza2");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ausschluss-bewerbungsverfahren")
        .setDescription("Amtliche Mitteilung – Ausschluss aus dem Bewerbungsverfahren")
        .addUserOption(option =>
            option
                .setName("ping_bewerber")
                .setDescription("Bewerber, der gepingt werden soll")
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("status")
                .setDescription("Status-Rolle (z. B. Abgelehnt)")
                .setRequired(false)
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Interaction
        if (interaction.deferred || interaction.replied) return;

        // ⏱️ Interaction sofort deferen
        try {
            await interaction.deferReply({ ephemeral: true });
        } catch {
            return;
        }

        // 🔒 Rechte prüfen
        if (!isAdmin(interaction.member)) {
            return interaction.editReply("❌ Keine Berechtigung.");
        }

        const bewerber = interaction.options.getUser("ping_bewerber");
        const statusRole = interaction.options.getRole("status");

        // 📜 Embed erstellen
        const embed = new EmbedBuilder()
            .setTitle("⛔ Amtliche Mitteilung – Ausschluss aus dem Bewerbungsverfahren")
            .setColor("DarkRed")
            .setDescription(
`Sehr geehrte Bewerberin, sehr geehrter Bewerber,

hiermit teilen wir Ihnen mit, dass Sie aufgrund festgestellter Abweichungen von den geltenden Einstellungsvoraussetzungen aus dem laufenden Bewerbungsverfahren ausgeschlossen wurden.

Die Entscheidung ist abschließend und erfolgt unter strenger Beachtung der verwaltungsinternen Vorgaben.

Mit freundlichen Grüßen  

**${interaction.user}**  
Dezernat Zentrale Aufgaben 2  
Personalwesen`
            )
            .setFooter({ text: "Amtliche Mitteilung – ohne Unterschrift gültig" })
            .setTimestamp();

        // 📢 Antwort senden
        await interaction.editReply({
            content: `${bewerber}${statusRole ? ` ${statusRole}` : ""}`,
            embeds: [embed],
        });
    },
};
