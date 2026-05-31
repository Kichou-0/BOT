const { embed, error } = require('../utils/helpers');
const { handleTicketInteraction } = require('../modules/tickets/handler');
const { handleGiveawayButton }    = require('../modules/giveaway/handler');
const { handlePollButton }        = require('../modules/polls/handler');
const { handleSetupInteraction }  = require('../commands/admin/setup');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {

    // ── Slash commands ──────────────────────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const cmd = client.commands.get(interaction.commandName);
      if (!cmd) return;
      try {
        await cmd.execute(interaction, client);
      } catch (err) {
        error(`/${interaction.commandName}:`, err.message);
        const e = embed({ desc: '❌ Une erreur est survenue.', color: 'error' });
        if (interaction.replied || interaction.deferred)
          await interaction.followUp({ embeds: [e], ephemeral: true }).catch(() => {});
        else
          await interaction.reply({ embeds: [e], ephemeral: true }).catch(() => {});
      }
      return;
    }

    // ── Buttons ─────────────────────────────────────────────────────────────
    if (interaction.isButton()) {
      if (interaction.customId.startsWith('ticket_'))   return handleTicketInteraction(interaction, client);
      if (interaction.customId.startsWith('giveaway_')) return handleGiveawayButton(interaction, client);
      if (interaction.customId.startsWith('poll_'))     return handlePollButton(interaction, client);
      if (interaction.customId.startsWith('setup_'))    return handleSetupInteraction(interaction, client);
    }

    // ── Select menus ─────────────────────────────────────────────────────────
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId.startsWith('ticket_'))  return handleTicketInteraction(interaction, client);
      if (interaction.customId.startsWith('setup_'))   return handleSetupInteraction(interaction, client);
    }

    // ── Modals ───────────────────────────────────────────────────────────────
    if (interaction.isModalSubmit()) {
      if (interaction.customId.startsWith('setup_')) return handleSetupInteraction(interaction, client);
    }
  },
};
