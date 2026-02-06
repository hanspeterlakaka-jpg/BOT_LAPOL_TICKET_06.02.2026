const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  PermissionFlagsBits,
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticketpanel")
    .setDescription("Erstellt das öffentliche und interne Ticketpanel"),

  async execute(interaction) {
    // 🔒 Nur Admins
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: "❌ Keine Berechtigung.",
        ephemeral: true,
      });
    }

    // ⏳ Defer, damit Discord nicht meckert
    await interaction.deferReply({ ephemeral: true });

    // ================= PUBLIC PANEL =================
    const publicEmbed = new EmbedBuilder()
      .setTitle("Kontaktmöglichkeit der Landespolizei Düsseldorf – Polizeipräsidium Mitte")
      .setDescription(
        'Sehr geehrte Damen und Herren,\n\nwillkommen im offiziellen Ticketsystem der Landespolizei Düsseldorf. '

        + 'Dieses digitale Ticketsystem bietet Ihnen eine zentrale Möglichkeit, dienstliche und organisatorische Anliegen strukturiert und nachvollziehbar an die Landespolizei Düsseldorf zu übermitteln.\n\n'
        
        + 'Ziel des Systems ist eine transparente und geordnete Bearbeitung Ihrer Anfrage. Alle eingehenden Tickets werden dokumentiert und ausschließlich von hierfür zuständigen und autorisierten Stellen bearbeitet.\n\n'
       
        +  'Bitte wählen Sie die passende Kategorie sorgfältig aus. Eine falsche Zuordnung kann die Bearbeitung verzögern oder zur Schließung des Tickets führen. Alle übermittelten Informationen werden gemäß den geltenden Vorgaben verarbeitet und archiviert.\n\n'

        + ' Die Bearbeitungsdauer ist abhängig vom Anfrageaufkommen sowie von dienstlichen Rahmenbedingungen. Um eine zügige Bearbeitung zu ermöglichen, bitten wir von Mehrfachanfragen zum selben Sachverhalt abzusehen.\n\n'
      
        +  'Bitte beachten Sie:\nAlle Tickets werden dokumentiert und archiviert.\n\n'

        + 'Mit dem Erstellen eines Tickets erklären Sie sich mit der Verarbeitung, Dokumentation und internen Weitergabe Ihrer Angaben einverstanden.\n\n'
      
        + 'Für Rückfragen stehen wir Ihnen gerne zur Verfügung.\n\nMit freundlichen Grüßen\nIhre Landespolizei Düsseldorf\n\n'


        + 'Hinweis:\nDieses Ticketsystem ersetzt keine Notrufnummern oder akuten Meldewege.',
      )
      .setColor(0x1f3a5f)
      .setFooter({ text: "Landespolizei Düsseldorf" });

    const publicRow = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("public_ticket")
        .setPlaceholder("Kategorie auswählen")
        .addOptions([
          { label: "Bewerbungsanliegen", description: "Bewerbungen & Rückfragen", value: "bewerbung" },
          { label: "Praktikumsanliegen", description: "Praktikumsanfragen", value: "praktikum" },
          { label: "Dienstaufsichtsbeschwerde", description: "Dienstaufsichtsbeschwerde", value: "beschwerde" },
          { label: "Höherer Polizeivollzugsdienst", description: "Höherer Polizeivollzugsdienst", value: "dienst" },
          { label: "Leitungsebene", description: "Anfragen an die Leitung", value: "leitung" },
        ])
    );

    // ================= INTERNAL PANEL =================
    const internalEmbed = new EmbedBuilder()
      .setTitle("Internes Ticketsystem – Landespolizei Düsseldorf")
      .setDescription(
        'Sehr geehrte Kolleginnen und Kollegen,\n\nwillkommen im internen Ticketsystem der Landespolizei Düsseldorf.\n\n'

        + 'Dieses digitale Ticketsystem bietet Ihnen eine zentrale Möglichkeit, dienstliche und organisatorische Anliegen strukturiert und nachvollziehbar an die zuständigen Stellen innerhalb der Landespolizei Düsseldorf zu übermitteln.\n\n'
      
        + 'Ziel des Systems ist eine transparente und geordnete Bearbeitung Ihrer Anfrage. Alle eingehenden Tickets werden dokumentiert und ausschließlich von hierfür zuständigen und autorisierten Stellen bearbeitet.\n\n'
       
        +  'Bitte wählen Sie die passende Kategorie sorgfältig aus. Eine falsche Zuordnung kann die Bearbeitung verzögern oder zur Schließung des Tickets führen. Alle übermittelten Informationen werden gemäß den geltenden Vorgaben verarbeitet und archiviert.\n\n'
      
        + 'Die Bearbeitungsdauer ist abhängig vom Anfrageaufkommen sowie von dienstlichen Rahmenbedingungen. Um eine zügige Bearbeitung zu ermöglichen, bitten wir von Mehrfachanfragen zum selben Sachverhalt abzusehen.\n\n'
      
        +  'Bitte beachten Sie:\nAlle Tickets werden dokumentiert und archiviert.\n\n'

        + 'Mit dem Erstellen eines Tickets erklären Sie sich mit der Verarbeitung, Dokumentation und internen Weitergabe Ihrer Angaben einverstanden.\n\n'

        + 'Dieses System ersetzt keine unmittelbaren dienstlichen Weisungen, Führungswege oder Eilmeldungen. In zeitkritischen Fällen sind die vorgesehenen dienstlichen Kommunikationswege zu nutzen.\n\n'
      
        + 'Mit der Erstellung eines Tickets erklären Sie sich mit der internen Verarbeitung, Dokumentation sowie der Weitergabe Ihrer Angaben an zuständige Organisationseinheiten einverstanden.\n\n'

        + 'Für Rückfragen stehen wir Ihnen gerne zur Verfügung.\n\nMit freundlichen Grüßen\nIhre Leitungsebene'
      )
      .setColor(0x1f3a5f)
      .setFooter({ text: "Landespolizei Düsseldorf – Intern" });

    const internalRow = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("internal_ticket")
        .setPlaceholder("Interne Kategorie auswählen")
        .addOptions([
          { label: "Interne Bewerbung", description: "Dienstinterne Bewerbung", value: "intern_bewerbung" },
          { label: "Beförderungskommission", description: "Beförderungsangelegenheiten", value: "befo" },
          { label: "DezernatZA1 – Rechtsabteilung", description: "Rechtsabteilung", value: "za1" },
          { label: "Dezernat ZA2 – Personalabteilung", description: "Personalangelegenheiten", value: "za2" },
          { label: "Dezernat ZA3 – Ausbildungsabteilung", description: "Aus- & Fortbildung", value: "za3" },
        ])
    );

    // ================= SENDEN =================
    await interaction.channel.send({ embeds: [publicEmbed], components: [publicRow] });
    await interaction.channel.send({ embeds: [internalEmbed], components: [internalRow] });

    await interaction.editReply({ content: "✅ Ticketpanel wurde erstellt.", ephemeral: true });
  },
};
