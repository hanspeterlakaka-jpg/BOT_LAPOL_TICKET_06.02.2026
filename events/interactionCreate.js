const {
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  Events
} = require("discord.js");

const GREETINGS = require("../greetings");
const isTeam = require("../utils/adminza2");



/* ================= KATEGORIEN ================= */

const CATEGORIES = {
  dienst: {
    parent: "1438924090877546516",
    roles: ["1438923803970371746"],
    greeting: GREETINGS.dienst,
  },
  beschwerde: {
    parent: "1438924079544406149",
    roles: ["1438923917690540082", "1438923883762815077"],
    greeting: GREETINGS.beschwerde,
  },
  bewerbung: {
    parent: "1438924132065611857",
    roles: ["1438923905594294322", "1458861261042483285"],
    greeting: GREETINGS.bewerbung,
  },
  praktikum: {
    parent: "1438975368722780292",
    roles: ["1438923905594294322", "1458861261042483285"],
    greeting: GREETINGS.praktikum,
  },
};

/* ================= HANDLER ================= */

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction) {

    /* ========== SLASH COMMANDS ========= */

    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (err) {
        console.error(err);
      }
      return;
    }

    /* ========== SELECT MENU (TICKET ERSTELLEN) ========= */

    if (interaction.isStringSelectMenu()) {
      await interaction.deferReply({ ephemeral: true });

      const key = interaction.values[0];
      const cfg = CATEGORIES[key];
      if (!cfg) return interaction.editReply("❌ Kategorie nicht gefunden.");

      const channel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}`.toLowerCase(),
        type: ChannelType.GuildText,
        parent: cfg.parent,
        topic: `owner=${interaction.user.id};claimedBy=none;locked=false`,
        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: [PermissionFlagsBits.ViewChannel],
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
            ],
          },
          ...cfg.roles.map(id => ({
            id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
            ],
          })),
        ],
      });

      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("ticket_claim")
          .setLabel("📌 Übernehmen")
          .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
          .setCustomId("ticket_lock")
          .setLabel("🔒 Sperren")
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId("ticket_unlock")
          .setLabel("🔓 Entsperren")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId("ticket_delete")
          .setLabel("🗑️ Löschen")
          .setStyle(ButtonStyle.Danger),
      );

      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setTitle("🎫 Ticket erstellt")
            .setDescription(cfg.greeting(interaction.user))
            .setColor(0x1f3a5f)
            .setTimestamp(),
        ],
        components: [buttons],
      });

      return interaction.editReply(`✅ Ticket erstellt: ${channel}`);
    }

    /* ========== BUTTONS ========= */

    if (!interaction.isButton()) return;
    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.channel;
    if (!channel?.topic) return interaction.editReply("❌ Kein Ticket.");

    const ownerId = channel.topic.match(/owner=(\d+)/)?.[1];
    const claimedId = channel.topic.match(/claimedBy=(\d+|none)/)?.[1];
    const locked = channel.topic.includes("locked=true");

    /* ===== CLAIM ===== */

    if (interaction.customId === "ticket_claim") {
      if (!isTeam(interaction.member))
        return interaction.editReply("❌ Keine Rechte.");

      await channel.setTopic(
        `owner=${ownerId};claimedBy=${interaction.user.id};locked=false`
      );

      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setDescription(`📌 Ticket übernommen von ${interaction.user}`)
            .setColor("Blue")
            .setTimestamp(),
        ],
      });

      return interaction.editReply("✅ Ticket übernommen.");
    }

    /* ===== LOCK ===== */

    if (interaction.customId === "ticket_lock") {
      if (!isTeam(interaction.member))
        return interaction.editReply("❌ Keine Rechte.");

      await channel.permissionOverwrites.edit(ownerId, {
        SendMessages: false,
      });

      await channel.setTopic(
        `owner=${ownerId};claimedBy=${claimedId};locked=true`
      );

      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setDescription("🔒 Ticket gesperrt.")
            .setColor("Orange")
            .setTimestamp(),
        ],
      });

      return interaction.editReply("🔒 Ticket gesperrt.");
    }

    /* ===== UNLOCK ===== */

    if (interaction.customId === "ticket_unlock") {
      if (!isTeam(interaction.member))
        return interaction.editReply("❌ Keine Rechte.");

      await channel.permissionOverwrites.edit(ownerId, {
        SendMessages: true,
      });

      await channel.setTopic(
        `owner=${ownerId};claimedBy=${claimedId};locked=false`
      );

      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setDescription("🔓 Ticket entsperrt.")
            .setColor("Green")
            .setTimestamp(),
        ],
      });

      return interaction.editReply("🔓 Ticket entsperrt.");
    }

    /* ===== DELETE ===== */

    if (interaction.customId === "ticket_delete") {
      if (!isTeam(interaction.member))
        return interaction.editReply("❌ Keine Rechte.");

      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setDescription("🗑️ Ticket wird gelöscht…")
            .setColor("Red")
            .setTimestamp(),
        ],
      });

      setTimeout(() => channel.delete().catch(() => {}), 3000);
      return interaction.editReply("🗑️ Ticket gelöscht.");
    }
  },
};
