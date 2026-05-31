require('dotenv').config();

const { Client, GatewayIntentBits, Partials } = require('discord.js');
const { loadCommands } = require('./handlers/commands');
const { loadEvents }   = require('./handlers/events');
const { startGiveawayScheduler } = require('./modules/giveaway/scheduler');
const { info, ok, error } = require('./utils/helpers');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.User, Partials.GuildMember],
});

(async () => {
  info('Démarrage du bot...');
  loadCommands(client);
  loadEvents(client);
  startGiveawayScheduler(client);
  await client.login(process.env.DISCORD_TOKEN);
})().catch(err => {
  error('Erreur fatale:', err);
  process.exit(1);
});

module.exports = client;
