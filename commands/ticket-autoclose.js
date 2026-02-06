const {
    SlashCommandBuilder,
    EmbedBuilder,
} = require("discord.js");

const isTeam = require("../utils/adminza2");

// ⏱ Auto-Close Timer pro Channel
const autoCloseTimers = new Map();
// 👀 Message-Collector pro Channel
const activityCollectors = new Map();

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ticket-autoclose")
        .setDescription("Schließt ein Ticket nach Inaktivität automatisch")
        .addIntegerOption(option =>
            option
                .setName("minuten")
                .setDescription("Inaktivität in Minuten")
                .setRequired(true)
                .setMinValue(1)
        ),

    async execute(interaction) {
        // 🛑 Schutz vor doppelter Verarbeitung
        if (interaction.deferred || interaction.replied) return;

        // 🔒 Rechte prüfen
        if (!isTeam(interaction.member)) {
            return interaction.reply({
                content: "❌ Keine Rechte.",
                ephemeral: true,
            });
        }

        const minutes = interaction.options.getInteger("minuten");
        const channel = interaction.channel;

        // ⏱️ Ephemeral antworten (kein defer nötig)
        await interaction.reply({
            content: `⏳ Auto-Close aktiviert. Ticket schließt nach **${minutes} Minuten Inaktivität**.`,
            ephemeral: true,
        });

        // 🧹 Alten Timer & Collector entfernen
        if (autoCloseTimers.has(channel.id)) {
            clearTimeout(autoCloseTimers.get(channel.id));
            autoCloseTimers.delete(channel.id);
        }

        if (activityCollectors.has(channel.id)) {
            activityCollectors.get(channel.id).stop();
            activityCollectors.delete(channel.id);
        }

        // 🔁 Timer starten
        const startTimer = () => {
            const timeout = setTimeout(async () => {
                try {
                    await channel.send({
                        embeds: [
                            new EmbedBuilder()
                                .setTitle("⏱ Ticket geschlossen")
                                .setDescription(
                                    "Dieses Ticket wurde aufgrund von Inaktivität automatisch geschlossen."
                                )
                                .setColor("Orange")
                                .setFooter({ text: "Landespolizei Düsseldorf" })
                                .setTimestamp(),
                        ],
                    });

                    setTimeout(() => {
                        channel.delete().catch(() => {});
                    }, 3000);
                } catch (err) {
                    console.error("Auto-Close Fehler:", err);
                }
            }, minutes * 60 * 1000);

            autoCloseTimers.set(channel.id, timeout);
        };

        startTimer();

        // 👀 Aktivität überwachen
        const collector = channel.createMessageCollector();

        collector.on("collect", () => {
            if (autoCloseTimers.has(channel.id)) {
                clearTimeout(autoCloseTimers.get(channel.id));
            }
            startTimer();
        });

        collector.on("end", () => {
            autoCloseTimers.delete(channel.id);
            activityCollectors.delete(channel.id);
        });

        activityCollectors.set(channel.id, collector);
    },
};
