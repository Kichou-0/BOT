const { ActivityType } = require('discord.js');
const { ok, info } = require('../utils/helpers');

module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    ok(`Connecté : ${client.user.tag}`);
    info(`Serveurs : ${client.guilds.cache.size}`);

    const activities = [
      { name: '/help • Bot tout-en-un', type: ActivityType.Playing },
      { name: `${client.guilds.cache.size} serveurs`, type: ActivityType.Watching },
      { name: '/setup • Configure ton serv', type: ActivityType.Listening },
    ];

    let i = 0;
    const update = () => {
      client.user.setPresence({ activities: [activities[i % activities.length]], status: 'online' });
      i++;
    };
    update();
    setInterval(update, 20_000);
  },
};
