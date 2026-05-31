const {
  ChannelType, PermissionFlagsBits,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder,
} = require('discord.js');
const { getConfig, getTickets, saveTicket } = require('../../utils/store');
const { embed } = require('../../utils/helpers');
const { randomUUID } = require('crypto');

// ─── Send panel to a channel ─────────────────────────────────────────────────
async function sendPanel(channel, guildId) {
  const cfg = getConfig(guildId);
  const menu = new StringSelectMenuBuilder()
    .setCustomId('ticket_open')
    .setPlaceholder('📂 Choisissez une catégorie')
    .addOptions(cfg.tickets.categories.map((c, i) => ({
      label: c.label, description: c.description, value: String(i), emoji: c.emoji,
    })));

  await channel.send({
    embeds: [embed({
      title: '🎫 Support — Ouvrir un ticket',
      desc:  'Sélectionnez une catégorie pour ouvrir un ticket.\nNous vous répondrons dans les plus brefs délais.',
      color: 'info',
      footer: 'Un seul ticket ouvert à la fois par utilisateur',
    })],
    components: [new ActionRowBuilder().addComponents(menu)],
  });
}

// ─── Router ──────────────────────────────────────────────────────────────────
async function handleTicketInteraction(interaction, client) {
  if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_open') {
    return openTicket(interaction, client);
  }
  if (interaction.isButton()) {
    if (interaction.customId === 'ticket_close') return closeTicket(interaction, client);
    if (interaction.customId === 'ticket_claim') {
      await interaction.reply({ content: `✅ Ticket pris en charge par <@${interaction.user.id}>` });
    }
  }
}

// ─── Open ─────────────────────────────────────────────────────────────────────
async function openTicket(interaction, client) {
  const cfg = getConfig(interaction.guild.id);
  if (!cfg.modules.tickets) return interaction.reply({ content: '❌ Module tickets désactivé.', ephemeral: true });

  // Check existing
  const existing = getTickets(interaction.guild.id).find(
    t => t.userId === interaction.user.id && t.status === 'open'
  );
  if (existing) {
    return interaction.reply({
      content: `❌ Tu as déjà un ticket ouvert : <#${existing.channelId}>`,
      ephemeral: true,
    });
  }

  await interaction.deferReply({ ephemeral: true });

  const catIdx = parseInt(interaction.values[0]);
  const cat    = cfg.tickets.categories[catIdx];
  const id     = randomUUID().slice(0, 8);

  const overwrites = [
    { id: interaction.guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
  ];
  if (cfg.tickets.supportRole) {
    overwrites.push({ id: cfg.tickets.supportRole, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageMessages] });
  }

  const options = {
    name: `ticket-${interaction.user.username}-${id}`,
    type: ChannelType.GuildText,
    topic: `Ticket ${cat.label} — ${interaction.user.tag}`,
    permissionOverwrites: overwrites,
  };

  const ch = await interaction.guild.channels.create(options);

  saveTicket(interaction.guild.id, {
    id, channelId: ch.id, userId: interaction.user.id,
    category: cat.label, status: 'open', createdAt: Date.now(),
  });

  const btns = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Fermer').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('ticket_claim').setLabel('✋ Prendre en charge').setStyle(ButtonStyle.Primary),
  );

  await ch.send({
    content: cfg.tickets.supportRole ? `<@&${cfg.tickets.supportRole}>` : '',
    embeds: [embed({
      title: `${cat.emoji} ${cat.label}`,
      desc:  `Bonjour <@${interaction.user.id}> !\nDécris ton problème, notre équipe reviendra vers toi rapidement.`,
      color: 'info',
      fields: [{ name: 'ID', value: `\`${id}\``, inline: true }],
      timestamp: true,
    })],
    components: [btns],
  });

  await interaction.editReply({ content: `✅ Ticket créé : ${ch}` });
}

// ─── Close ────────────────────────────────────────────────────────────────────
async function closeTicket(interaction, client) {
  await interaction.deferReply();

  const tickets = getTickets(interaction.guild.id);
  const ticket  = tickets.find(t => t.channelId === interaction.channel.id && t.status === 'open');

  if (!ticket) return interaction.editReply({ content: '❌ Ticket introuvable.' });

  // Transcript
  const msgs = await interaction.channel.messages.fetch({ limit: 100 });
  const transcript = [...msgs.values()].reverse()
    .map(m => `[${new Date(m.createdTimestamp).toLocaleString('fr-FR')}] ${m.author.tag}: ${m.content}`)
    .join('\n');

  ticket.status     = 'closed';
  ticket.closedAt   = Date.now();
  ticket.closedBy   = interaction.user.id;
  ticket.transcript = transcript;
  saveTicket(interaction.guild.id, ticket);

  const cfg = getConfig(interaction.guild.id);
  if (cfg.tickets.logChannel) {
    const logCh = interaction.guild.channels.cache.get(cfg.tickets.logChannel);
    if (logCh) {
      await logCh.send({
        embeds: [embed({
          title: '🔒 Ticket fermé',
          color: 'warning',
          fields: [
            { name: 'ID',       value: ticket.id,                               inline: true },
            { name: 'Catégorie',value: ticket.category,                         inline: true },
            { name: 'Ouvert par',value: `<@${ticket.userId}>`,                  inline: true },
            { name: 'Fermé par', value: `<@${interaction.user.id}>`,            inline: true },
            { name: 'Durée',     value: msToHuman(Date.now() - ticket.createdAt), inline: true },
          ],
          timestamp: true,
        })],
      }).catch(() => {});
    }
  }

  await interaction.editReply({ content: '🔒 Fermeture dans 5 secondes...' });
  setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
}

function msToHuman(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

module.exports = { sendPanel, handleTicketInteraction };
