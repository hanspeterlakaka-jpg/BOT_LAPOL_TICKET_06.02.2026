require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const transcripts = require('discord-html-transcripts');
const fs = require('fs');
const path = require('path');


// ✅ GREETINGS importieren, keine lokale Deklaration mehr
const GREETINGS = require('./greetings.js');


/* ================= CLIENT ================= */
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
  ],
});

/* ================= IDS ================= */
const PUBLIC_PANEL = '1438924278920642702';
const INTERNAL_PANEL = '1438924338970624217';
const TRANSCRIPT_CHANNEL = '1438924259463401522';

/* ================= STATE ================= */
let publicCounter = 0;
let internalCounter = 0;
const ticketClaimedBy = {};
const ticketBaseName = {};


/* ================= HELPER ================= */
function pad(num) {
  return num.toString().padStart(4, '0');
}
function ticketEmbed(title, description) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(0x1f3a5f)
    .setFooter({ text: 'Landespolizei Düsseldorf' })
    .setTimestamp();
}
function buildMenu(id, categories) {
  return new StringSelectMenuBuilder()
    .setCustomId(id)
    .setPlaceholder('Kategorie auswählen')
    .addOptions(
      Object.entries(categories).map(([key, c]) => ({
        label: c.label,
        description: c.description,
        value: key,
      }))
    );
}

/* ================= CATEGORIES ================= */
const PUBLIC_CATEGORIES = {
  bewerbung: {
    label: 'Bewerbungsticket',
    description: 'Bewerbungen',
    parent: '1438924132065611857',
    greeting: GREETINGS.bewerbung,
    roles: { view: ['1438923905594294322'], ping: ['1438923913160818740'] },
  },
  praktikum: {
    label: 'Praktikumsticket',
    description: 'Praktikumsanfragen',
    parent: '1438975368722780292',
    greeting: GREETINGS.praktikum,
    roles: { view: ['1438923905594294322'], ping: ['1438923913160818740'] },
  },
  beschwerde: {
    label: 'Dienstaufsichtsbeschwerdeticket',
    description: 'Beschwerden',
    parent: '1438924079544406149',
    greeting: GREETINGS.beschwerde,
    roles: { view: ['1438923917690540082'], ping: ['1438923917690540082'] },
  },
  dienst: {
    label: 'Höherer Polizeivollzugsdienst',
    description: 'Sensible Anliegen',
    parent: '1438924090877546516',
    greeting: GREETINGS.dienst,
    roles: { view: ['1438923803970371746'], ping: ['1438923803970371746'] },
  },
  leitung: {
    label: 'Leitungsebenenticket',
    description: 'Anliegen an Leitung',
    parent: '1438924123010109591',
    greeting: GREETINGS.leitung,
    roles: { view: ['1438923793073438733'], ping: ['1438923793073438733'] },
  },
};
const INTERNAL_CATEGORIES = {
  intern_bewerbung: {
    label: 'Interne Bewerbung',
    description: 'Dienstintern',
    parent: '1439665143842869389',
    greeting: GREETINGS.ibewerbung,
    roles: { view: ['1438923854385774625','1438923867719467109'], ping: ['1438923867719467109'] },
  },
  befo: {
    label: 'Beförderungskommission',
    description: 'Beförderungen',
    parent: '1461082942343217216',
    greeting: GREETINGS.befkom,
    roles: { view: ['1438923918684590140'], ping: ['1438923918684590140'] },
  },
  za1: {
    label: 'Dezernat ZA1',
    description: 'Rechtsabteilung',
    parent: '1439664238120534157',
    greeting: GREETINGS.za1,
    roles: { view: ['1438923904537329845'], ping: ['1438923904537329845'] },
  },
  za2: {
    label: 'Dezernat ZA2',
    description: 'Personalabteilung',
    parent: '1439663969064321096',
    greeting: GREETINGS.za2,
    roles: { view: ['1438923905594294322'], ping: ['1438923905594294322'] },
  },
  za3: {
    label: 'Dezernat ZA3',
    description: 'Ausbildung',
    parent: '1439664412712632472',
    greeting: GREETINGS.za3,
    roles: { view: ['1438923896597385346'], ping: ['1438923896597385346'] },
  },
};


/* ================= COMMANDS ================= */
client.commands = new Map();
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
  for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) client.commands.set(command.data.name, command);
  }
}

/* ================= READY ================= */
client.once('ready', () => console.log(`✅ Bot online als ${client.user.tag}`));

/* ================= INTERACTIONS ================= */
client.on('interactionCreate', async interaction => {
  try {
    // Slash-Command
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      await command.execute(interaction);
      return;
    }

    // SelectMenu
    if (interaction.isStringSelectMenu()) {
      const isInternal = interaction.customId === 'internal_ticket';
      const categories = isInternal ? INTERNAL_CATEGORIES : PUBLIC_CATEGORIES;
      const cfg = categories[interaction.values[0]];
      if (!cfg) return interaction.reply({ content: '❌ Ungültige Kategorie', ephemeral: true });

      const number = pad(isInternal ? ++internalCounter : ++publicCounter);
      const baseName = `ticket-${number}`;

      const channel = await interaction.guild.channels.create({
        name: baseName,
        type: ChannelType.GuildText,
        parent: cfg.parent,
        topic: interaction.user.id,
        permissionOverwrites: [
          { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
          ...(cfg.roles.view || []).map(r => ({ id: r, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] })),
        ],
      });

      ticketBaseName[channel.id] = baseName;

      const pings = (cfg.roles.ping || []).map(r => `<@&${r}>`).join(' ');
      if (pings) { const msg = await channel.send(`${interaction.user} ${pings}`); setTimeout(() => msg.delete().catch(() => {}), 2000); }

      await channel.send({ embeds: [ticketEmbed('Ticket eröffnet', cfg.greeting(interaction.user))],
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('claim').setLabel('👮 Ticket übernehmen').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('close').setLabel('❌ Ticket schließen').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('delete').setLabel('❗ Ticket löschen').setStyle(ButtonStyle.Danger)
          )
        ]
      });

      return interaction.reply({ content: `✅ Ticket erstellt: ${channel}`, ephemeral: true });
    }

    // Buttons
    if (!interaction.isButton()) return;
    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.channel;

if (interaction.customId === 'claim') {
  if (interaction.user.id === channel.topic)
    return interaction.editReply('❌ Du kannst dein eigenes Ticket nicht übernehmen.');

  if (!ticketClaimedBy[channel.id]) {
    ticketClaimedBy[channel.id] = interaction.user.id;
    await channel.setName(`${ticketBaseName[channel.id]} | ${interaction.member.displayName}`);

    // Besitzer-Objekt holen
    const ticketOwner = await channel.guild.members.fetch(channel.topic);

    // Sichtbarkeit einstellen
    await channel.permissionOverwrites.set([
      {
        id: interaction.user.id, // Bearbeiter
        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'],
      },
      {
        id: ticketOwner.id, // Ersteller
        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'],
      },
      {
        id: channel.guild.roles.everyone, // alle anderen
        deny: ['ViewChannel'],
      },
    ]);

    await channel.send({ embeds: [ticketEmbed('Ticket übernommen', `Bearbeiter: ${interaction.user}`)] });
    return interaction.editReply('✅ Ticket übernommen.');
  } else {
    // Ticket freigeben
    delete ticketClaimedBy[channel.id];
    await channel.setName(ticketBaseName[channel.id]);

    // Permissions zurücksetzen (optional)
    await channel.permissionOverwrites.set([
      {
        id: channel.guild.roles.everyone,
        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'],
      },
    ]);

    await channel.send({ embeds: [ticketEmbed('Ticket freigegeben', `${interaction.user} hat das Ticket freigegeben.`)] });
    return interaction.editReply('✅ Ticket freigegeben.');
  }
}



    if (interaction.customId === 'close') {
      await channel.setName(`${ticketBaseName[channel.id]}-geschlossen`);
      await channel.send({ embeds: [ticketEmbed('Ticket geschlossen', `Geschlossen durch ${interaction.user}`)] });
      return interaction.editReply('Ticket geschlossen.');
    }

    if (interaction.customId === 'delete') {
      const transcript = await transcripts.createTranscript(channel, { fileName: `${channel.name}.html` });
      const logChannel = await interaction.guild.channels.fetch(TRANSCRIPT_CHANNEL);
      await logChannel.send({ files: [transcript] });
      setTimeout(() => channel.delete().catch(() => {}), 2000);
      return interaction.editReply('Ticket wird gelöscht.');
    }

  } catch (err) {
    console.error(err);
    if (!interaction.replied) await interaction.reply({ content: '❌ Fehler bei der Interaktion', ephemeral: true });
  }
});

/* ================= LOGIN ================= */
client.login(process.env.DISCORD_TOKEN);