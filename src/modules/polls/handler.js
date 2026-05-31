const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getPolls, savePoll } = require('../../utils/store');
const { embed } = require('../../utils/helpers');
const { randomUUID } = require('crypto');

const EMOJIS = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟'];

function buildPollEmbed(p) {
  const total = Object.keys(p.votes).length;
  const lines = p.options.map((opt, i) => {
    const count = Object.values(p.votes).filter(v => v === String(i)).length;
    const pct   = total ? Math.round(count / total * 100) : 0;
    const bar   = '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10));
    return `**${EMOJIS[i]} ${opt}**\n\`${bar}\` ${pct}% (${count})`;
  });
  return embed({
    title: `📊 ${p.question}`,
    desc:  lines.join('\n\n'),
    color: p.ended ? 'warning' : 'info',
    fields: [{ name: 'Total', value: `${total} vote${total !== 1 ? 's' : ''}`, inline: true }],
    footer: p.ended ? 'Sondage terminé' : p.anonymous ? 'Vote anonyme' : 'Vote public',
    timestamp: true,
  });
}

async function createPoll(channel, guildId, question, options, durationMs, anonymous = false) {
  const p = {
    id: randomUUID().slice(0, 8),
    guildId, channelId: channel.id, messageId: '',
    question, options, votes: {},
    endsAt: durationMs ? Date.now() + durationMs : null,
    ended: false, anonymous,
  };

  // Build button rows (max 5 per row)
  const rows = [];
  for (let i = 0; i < options.length; i += 5) {
    const row = new ActionRowBuilder();
    for (let j = i; j < Math.min(i + 5, options.length); j++) {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`poll_vote_${p.id}_${j}`)
          .setLabel(`${EMOJIS[j]} ${options[j].slice(0, 20)}`)
          .setStyle(ButtonStyle.Primary)
      );
    }
    rows.push(row);
  }

  const msg = await channel.send({ embeds: [buildPollEmbed(p)], components: rows });
  p.messageId = msg.id;
  savePoll(guildId, p);
  return p;
}

async function handlePollButton(interaction, client) {
  const parts = interaction.customId.split('_'); // poll_vote_id_optionIdx
  const id    = parts[2];
  const optIdx = parts[3];

  const polls = getPolls(interaction.guild.id);
  const p = polls.find(x => x.id === id);

  if (!p || p.ended) return interaction.reply({ content: '❌ Ce sondage est terminé.', ephemeral: true });

  const prev = p.votes[interaction.user.id];
  p.votes[interaction.user.id] = optIdx;
  savePoll(interaction.guild.id, p);

  const changed = prev !== undefined && prev !== optIdx;
  await interaction.reply({
    content: changed
      ? `✅ Vote modifié pour **${p.options[parseInt(optIdx)]}**`
      : `✅ Vote enregistré : **${p.options[parseInt(optIdx)]}**`,
    ephemeral: true,
  });

  try { await interaction.message.edit({ embeds: [buildPollEmbed(p)] }); } catch {}
}

module.exports = { createPoll, handlePollButton };
