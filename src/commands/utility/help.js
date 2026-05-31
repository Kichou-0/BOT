const { SlashCommandBuilder } = require('discord.js');
const { embed } = require('../../utils/helpers');

const CMDS = {
  '⚙️ Admin': [
    '`/setup`              → Wizard : crée salons, catégories & rôles automatiquement',
    '`/config info`        → Voir la config actuelle',
    '`/config module`      → Activer/désactiver un module',
    '`/config welcome`     → Configurer les messages de bienvenue',
    '`/config logs`        → Configurer le salon de logs',
    '`/config leveling`    → Configurer le système XP',
    '`/config automod`     → Configurer l\'automod',
    '`/config tickets`     → Envoyer le panel de tickets',
  ],
  '🔨 Modération': [
    '`/mod ban`            → Bannir un membre',
    '`/mod kick`           → Expulser un membre',
    '`/mod mute`           → Mettre en sourdine (timeout)',
    '`/mod unmute`         → Lever la sourdine',
    '`/mod warn`           → Avertir un membre',
    '`/mod warnings`       → Voir les avertissements',
    '`/mod clearwarn`      → Effacer les avertissements',
    '`/mod clear`          → Supprimer des messages',
  ],
  '⭐ Leveling': [
    '`/rank show`          → Ton rang XP (ou celui d\'un membre)',
    '`/rank top`           → Classement XP du serveur',
    '`/rank setxp`         → [Admin] Définir l\'XP d\'un membre',
  ],
  '🎉 Giveaway': [
    '`/giveaway create`    → Créer un giveaway',
    '`/giveaway end`       → Terminer un giveaway maintenant',
    '`/giveaway reroll`    → Nouveau tirage au sort',
    '`/giveaway list`      → Lister les giveaways actifs',
  ],
  '📊 Sondages & Info': [
    '`/poll`               → Créer un sondage interactif',
    '`/info server`        → Informations sur le serveur',
    '`/info user`          → Informations sur un membre',
    '`/info avatar`        → Voir l\'avatar d\'un membre',
  ],
  '🎮 Fun': [
    '`/fun 8ball`          → Boule magique',
    '`/fun dice`           → Lancer un dé',
    '`/fun coinflip`       → Pile ou face',
    '`/fun rps`            → Pierre Feuille Ciseaux',
  ],
};

const data = new SlashCommandBuilder()
  .setName('help')
  .setDescription('📖 Liste toutes les commandes')
  .addStringOption(o => o.setName('catégorie').setDescription('Catégorie').addChoices(
    { name: '⚙️ Admin',       value: 'admin' },
    { name: '🔨 Modération',  value: 'mod'   },
    { name: '⭐ Leveling',    value: 'xp'    },
    { name: '🎉 Giveaway',    value: 'gw'    },
    { name: '📊 Sondages',    value: 'polls' },
    { name: '🎮 Fun',         value: 'fun'   },
  ));

async function execute(interaction) {
  const cat = interaction.options.getString('catégorie');

  if (!cat) {
    const fields = Object.entries(CMDS).map(([name, lines]) => ({
      name, value: lines.slice(0, 3).join('\n') + (lines.length > 3 ? `\n*…et ${lines.length - 3} autres*` : ''),
    }));
    return interaction.reply({
      embeds: [embed({
        title: '📖 Aide — Commandes disponibles',
        desc: 'Utilise `/help catégorie` pour voir le détail d\'une catégorie.',
        fields,
        color: 'info',
        footer: 'Bot Discord tout-en-un',
      })],
      ephemeral: true,
    });
  }

  const MAP = { admin: '⚙️ Admin', mod: '🔨 Modération', xp: '⭐ Leveling', gw: '🎉 Giveaway', polls: '📊 Sondages & Info', fun: '🎮 Fun' };
  const key = MAP[cat];
  await interaction.reply({
    embeds: [embed({
      title: `📖 Aide — ${key}`,
      desc: CMDS[key].join('\n'),
      color: 'info',
    })],
    ephemeral: true,
  });
}

module.exports = { data, execute };
