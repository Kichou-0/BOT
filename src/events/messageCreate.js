const { getConfig }   = require('../utils/store');
const { handleXp }    = require('../modules/xp/xp');
const { handleAutomod } = require('../modules/automod/automod');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;
    const cfg = getConfig(message.guild.id);

    if (cfg.modules.automod) {
      const deleted = await handleAutomod(message, cfg);
      if (deleted) return;
    }

    if (cfg.modules.leveling) {
      await handleXp(message, cfg, client);
    }
  },
};
