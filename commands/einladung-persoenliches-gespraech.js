const {
    SlashCommandBuilder,
    EmbedBuilder,
} = require("discord.js");

const isAdmin = require("../utils/adminza2");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("einladung-gespraech")
        .setDescription("Amtliche Mitteilung – Einladung zum persönlichen Gespräch")
        .addUserOption(option =>
            option
                .setName("bewerber")
                .setDescription("Bewerber pingen")
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("status")
                .setDescription("Optionale Rolle (z. B. Eingeladen)")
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

        // 📜 Embed erstellen
        const embed = new EmbedBuilder()
            .setTitle("📨 Amtliche Mitteilung – Einladung zum persönlichen Gespräch")
            .setColor("Blue")
            .setDescription(
`Sehr geehrte Bewerberin, sehr geehrter Bewerber,

im Rahmen des laufenden Bewerbungsverfahrens für den Polizeivollzugsdienst laden wir Sie hiermit zu einem persönlichen Gespräch ein.

Dieses Gespräch dient der abschließenden Beurteilung Ihrer persönlichen, charakterlichen und fachlichen Eignung.

Der genaue Termin sowie weitere organisatorische Hinweise werden Ihnen gesondert übermittelt.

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
