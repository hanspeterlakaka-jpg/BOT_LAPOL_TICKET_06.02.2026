require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

// Überprüfen, ob die wichtigsten Umgebungsvariablen gesetzt sind
if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID || !process.env.GUILD_ID) {
  console.error('❌ Bitte überprüfe deine .env: DISCORD_TOKEN, CLIENT_ID und GUILD_ID müssen gesetzt sein!');
  process.exit(1);
}

console.log('✅ Umgebungsvariablen gefunden:');
console.log('TOKEN:', !!process.env.DISCORD_TOKEN);
console.log('CLIENT_ID:', process.env.CLIENT_ID);
console.log('GUILD_ID:', process.env.GUILD_ID);

// Kommandos sammeln
const commands = [];
const commandsPath = path.join(__dirname, 'commands');

if (!fs.existsSync(commandsPath)) {
  console.error(`❌ Commands-Ordner existiert nicht: ${commandsPath}`);
  process.exit(1);
}

const commandFiles = fs
  .readdirSync(commandsPath)
  .filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);

  if (!command.data || !command.execute) {
    console.warn(`⚠️ Übersprungen: ${file} (fehlende data oder execute Funktion)`);
    continue;
  }

  commands.push(command.data.toJSON());
}

if (commands.length === 0) {
  console.warn('⚠️ Keine Slash-Commands zum Deployen gefunden.');
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`🔄 Deploye ${commands.length} Slash-Command(s) für die Gilde...`);

    const data = await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );

    console.log(`✅ Slash-Commands erfolgreich deployed: ${commands.map(c => c.name).join(', ')}`);
  } catch (error) {
    console.error('❌ Fehler beim Deployen der Slash-Commands:', error);
  }
})();
