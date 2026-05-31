const {
  SlashCommandBuilder, PermissionFlagsBits, ChannelType,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder,
} = require('discord.js');
const { getConfig, saveConfig } = require('../../utils/store');
const { embed, info, error } = require('../../utils/helpers');

// ─── Types de permissions par salon ──────────────────────────────────────────
//
//  'readOnly'     → membres : voir + réagir seulement (pas écrire)
//  'announce'     → membres : voir + réagir | staff : écrire
//  'public'       → tout le monde peut écrire
//  'staffOnly'    → invisible pour les membres
//  'ticketPanel'  → membres : voir + réagir | staff : tout
//
// ─────────────────────────────────────────────────────────────────────────────

const TEMPLATES = {
  gaming: {
    label: 'Gaming 🎮',
    categories: [
      { name: '📌 INFORMATIONS', channels: [
        { name: 'règlement',    type: ChannelType.GuildText,  perm: 'readOnly'  },
        { name: 'annonces',     type: ChannelType.GuildText,  perm: 'announce'  },
        { name: 'rôles',        type: ChannelType.GuildText,  perm: 'readOnly'  },
      ]},
      { name: '💬 GÉNÉRAL', channels: [
        { name: 'général',      type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'présentations',type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'screenshots',  type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'memes',        type: ChannelType.GuildText,  perm: 'public'    },
      ]},
      { name: '🎮 GAMING', channels: [
        { name: 'lfg',          type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'Gaming 1',     type: ChannelType.GuildVoice, perm: 'public'    },
        { name: 'Gaming 2',     type: ChannelType.GuildVoice, perm: 'public'    },
        { name: 'AFK',          type: ChannelType.GuildVoice, perm: 'public'    },
      ]},
      { name: '🎫 TICKETS', channels: [
        { name: 'ouvrir-un-ticket', type: ChannelType.GuildText, perm: 'ticketPanel' },
      ]},
      { name: '⚙️ STAFF', channels: [
        { name: 'staff-chat',   type: ChannelType.GuildText,  perm: 'staffOnly' },
        { name: 'logs',         type: ChannelType.GuildText,  perm: 'staffOnly' },
        { name: 'sanctions',    type: ChannelType.GuildText,  perm: 'staffOnly' },
      ]},
    ],
    roles: [
      { name: '👑 Propriétaire', color: '#FFD700', admin: true  },
      { name: '🛡️ Admin',        color: '#FF4444', admin: true  },
      { name: '🔨 Modérateur',   color: '#FF8800', admin: false },
      { name: '🎮 Joueur',       color: '#00AAFF', admin: false },
      { name: '🆕 Nouveau',      color: '#888888', admin: false },
      { name: '🤖 Bot',          color: '#5865F2', admin: false },
    ],
  },

  community: {
    label: 'Communauté 👥',
    categories: [
      { name: '📌 BIENVENUE', channels: [
        { name: 'règlement',    type: ChannelType.GuildText,  perm: 'readOnly'  },
        { name: 'annonces',     type: ChannelType.GuildText,  perm: 'announce'  },
        { name: 'bienvenue',    type: ChannelType.GuildText,  perm: 'readOnly'  },
      ]},
      { name: '💬 DISCUSSION', channels: [
        { name: 'général',      type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'off-topic',    type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'humour',       type: ChannelType.GuildText,  perm: 'public'    },
      ]},
      { name: '🎨 CRÉATIVITÉ', channels: [
        { name: 'art',          type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'musique',      type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'projets',      type: ChannelType.GuildText,  perm: 'public'    },
      ]},
      { name: '🎙️ VOCAL', channels: [
        { name: 'Discussion 1', type: ChannelType.GuildVoice, perm: 'public'    },
        { name: 'Discussion 2', type: ChannelType.GuildVoice, perm: 'public'    },
        { name: 'AFK',          type: ChannelType.GuildVoice, perm: 'public'    },
      ]},
      { name: '🎫 TICKETS', channels: [
        { name: 'ouvrir-un-ticket', type: ChannelType.GuildText, perm: 'ticketPanel' },
      ]},
      { name: '⚙️ STAFF', channels: [
        { name: 'staff-chat',   type: ChannelType.GuildText,  perm: 'staffOnly' },
        { name: 'logs',         type: ChannelType.GuildText,  perm: 'staffOnly' },
      ]},
    ],
    roles: [
      { name: '👑 Propriétaire', color: '#FFD700', admin: true  },
      { name: '🛡️ Admin',        color: '#FF4444', admin: true  },
      { name: '🔨 Modérateur',   color: '#FF8800', admin: false },
      { name: '⭐ VIP',          color: '#FFAA00', admin: false },
      { name: '👤 Membre',       color: '#00CC88', admin: false },
      { name: '🆕 Nouveau',      color: '#888888', admin: false },
    ],
  },

  business: {
    label: 'Business 💼',
    categories: [
      { name: '📋 ORGANISATION', channels: [
        { name: 'annonces',     type: ChannelType.GuildText,  perm: 'announce'  },
        { name: 'règles',       type: ChannelType.GuildText,  perm: 'readOnly'  },
        { name: 'ressources',   type: ChannelType.GuildText,  perm: 'readOnly'  },
      ]},
      { name: '💬 COMMUNICATION', channels: [
        { name: 'général',      type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'idées',        type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'feedback',     type: ChannelType.GuildText,  perm: 'public'    },
      ]},
      { name: '🔧 PROJETS', channels: [
        { name: 'dev',          type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'design',       type: ChannelType.GuildText,  perm: 'public'    },
        { name: 'marketing',    type: ChannelType.GuildText,  perm: 'public'    },
      ]},
      { name: '📞 RÉUNIONS', channels: [
        { name: 'Réunion',      type: ChannelType.GuildVoice, perm: 'public'    },
        { name: 'Bureau',       type: ChannelType.GuildVoice, perm: 'public'    },
      ]},
      { name: '🎫 TICKETS', channels: [
        { name: 'ouvrir-un-ticket', type: ChannelType.GuildText, perm: 'ticketPanel' },
      ]},
      { name: '🔒 MANAGEMENT', channels: [
        { name: 'direction',    type: ChannelType.GuildText,  perm: 'staffOnly' },
        { name: 'logs',         type: ChannelType.GuildText,  perm: 'staffOnly' },
      ]},
    ],
    roles: [
      { name: '👑 CEO',         color: '#FFD700', admin: true  },
      { name: '🏢 Manager',     color: '#FF4444', admin: true  },
      { name: '💻 Dev',         color: '#0088FF', admin: false },
      { name: '🎨 Designer',    color: '#FF66AA', admin: false },
      { name: '📊 Marketing',   color: '#FF8800', admin: false },
      { name: '👤 Employé',     color: '#888888', admin: false },
    ],
  },
};

// ─── Sessions ──────────────────────────────────────────────────────────────────
const sessions = new Map();

// ─── Command ───────────────────────────────────────────────────────────────────
const data = new SlashCommandBuilder()
  .setName('setup')
  .setDescription('🔧 Configure ton serveur automatiquement (salons, rôles, permissions)')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

async function execute(interaction) {
  sessions.set(interaction.user.id, {});

  const select = new StringSelectMenuBuilder()
    .setCustomId('setup_type')
    .setPlaceholder('Quel type de serveur ?')
    .addOptions(
      { label: 'Gaming 🎮',     value: 'gaming',    description: 'Serveur orienté jeux vidéo' },
      { label: 'Communauté 👥', value: 'community', description: 'Serveur communautaire généraliste' },
      { label: 'Business 💼',   value: 'business',  description: 'Serveur professionnel / équipe' },
    );

  await interaction.reply({
    embeds: [embed({
      title: '🔧 Wizard de configuration — Étape 1/2',
      desc: 'Choisis le type de serveur.\nJe créerai automatiquement les salons, catégories, rôles et **permissions**.',
      color: 'info',
      footer: '⚠️ Cette action modifie la structure de ton serveur',
    })],
    components: [new ActionRowBuilder().addComponents(select)],
    ephemeral: true,
  });
}

// ─── Interaction router ────────────────────────────────────────────────────────
async function handleSetupInteraction(interaction, client) {

  if (interaction.isStringSelectMenu() && interaction.customId === 'setup_type') {
    const tpl = interaction.values[0];
    sessions.set(interaction.user.id, { type: tpl });
    const t = TEMPLATES[tpl];

    const catList = t.categories.map(c => {
      const icons = c.channels.map(ch => permIcon(ch.perm)).join(' ');
      return `**${c.name}** — ${c.channels.length} salons ${icons}`;
    }).join('\n');

    const confirm = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('setup_confirm').setLabel('✅ Créer').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('setup_cancel').setLabel('❌ Annuler').setStyle(ButtonStyle.Danger),
    );

    await interaction.update({
      embeds: [embed({
        title: `🔧 Wizard — Étape 2/2 — ${t.label}`,
        desc: 'Voici ce qui va être créé :',
        color: 'warning',
        fields: [
          { name: '📁 Catégories & Salons', value: catList },
          { name: '🎭 Rôles', value: t.roles.map(r => r.name).join(', ') },
          { name: '🔐 Légende permissions', value: '📢 Annonces  •  👁️ Lecture seule  •  💬 Public  •  🎫 Tickets  •  🔒 Staff uniquement' },
        ],
        footer: '⚠️ Irréversible — les salons/rôles existants ne sont pas supprimés',
      })],
      components: [confirm],
    });
    return;
  }

  if (interaction.isButton() && interaction.customId === 'setup_cancel') {
    sessions.delete(interaction.user.id);
    await interaction.update({ embeds: [embed({ desc: '❌ Setup annulé.', color: 'error' })], components: [] });
    return;
  }

  if (interaction.isButton() && interaction.customId === 'setup_confirm') {
    const session = sessions.get(interaction.user.id);
    if (!session?.type) return;

    await interaction.update({
      embeds: [embed({ title: '⏳ Création en cours...', desc: 'Création des rôles, salons et permissions... patiente.', color: 'warning' })],
      components: [],
    });

    try {
      const result = await buildServer(interaction.guild, session.type);
      sessions.delete(interaction.user.id);

      const cfg = getConfig(interaction.guild.id);
      if (result.logs)        cfg.logs.channel         = result.logs;
      if (result.welcome)     cfg.welcome.channel       = result.welcome;
      if (result.ticketPanel) cfg.tickets.logChannel    = result.ticketPanel;
      if (result.staffRole)   cfg.tickets.supportRole   = result.staffRole;
      saveConfig(cfg);

      await interaction.editReply({
        embeds: [embed({
          title: '✅ Serveur configuré !',
          desc: [
            `Template **${TEMPLATES[session.type].label}** appliqué avec succès !`,
            '',
            '**Permissions appliquées :**',
            '📢 `annonces` → Staff écrit, membres réagissent seulement',
            '👁️ `règlement` `rôles` → Lecture seule pour les membres',
            '💬 `général` etc. → Tout le monde peut écrire',
            '🎫 `ouvrir-un-ticket` → Panel ticket envoyé automatiquement',
            '🔒 `staff-chat` `logs` → Invisible pour les membres',
            '',
            'Utilise `/config` pour personnaliser les modules.',
          ].join('\n'),
          color: 'success',
        })],
      });
    } catch (err) {
      error('Setup error:', err.message);
      await interaction.editReply({ embeds: [embed({ title: '❌ Erreur', desc: err.message, color: 'error' })] });
    }
  }
}

// ─── Build server ──────────────────────────────────────────────────────────────
async function buildServer(guild, templateKey) {
  const tpl    = TEMPLATES[templateKey];
  const result = {};
  const sleep  = ms => new Promise(r => setTimeout(r, ms));

  // ── 1. Créer les rôles ────────────────────────────────────────────────────
  const createdRoles = {}; // nom -> id
  for (const r of tpl.roles) {
    try {
      const role = await guild.roles.create({
        name: r.name, color: r.color,
        hoist: true, mentionable: !r.admin,
        reason: 'Bot Setup',
      });
      createdRoles[r.name] = role.id;
      info(`Rôle créé : ${r.name}`);
      await sleep(300);
    } catch (e) {
      error(`Rôle ${r.name}:`, e.message);
    }
  }

  // Trouver les IDs importants
  const adminRoleId = Object.entries(createdRoles).find(([n]) =>
    n.includes('Admin') || n.includes('CEO') || n.includes('Manager')
  )?.[1];

  const staffRoleId = Object.entries(createdRoles).find(([n]) =>
    n.includes('Modérateur') || n.includes('Manager') || n.includes('Admin') || n.includes('CEO')
  )?.[1];

  const ownerRoleId = Object.entries(createdRoles).find(([n]) =>
    n.includes('Propriétaire') || n.includes('CEO')
  )?.[1];

  result.staffRole = staffRoleId;

  // ── 2. Créer catégories et salons ─────────────────────────────────────────
  for (const cat of tpl.categories) {
    try {
      const category = await guild.channels.create({
        name: cat.name,
        type: ChannelType.GuildCategory,
        reason: 'Bot Setup',
      });
      await sleep(300);

      for (const ch of cat.channels) {
        const overwrites = buildOverwrites(
          guild, ch.perm,
          { ownerRoleId, adminRoleId, staffRoleId }
        );

        const created = await guild.channels.create({
          name:               ch.name,
          type:               ch.type,
          parent:             category.id,
          permissionOverwrites: overwrites,
          reason:             'Bot Setup',
        });
        await sleep(300);

        info(`Salon créé : #${ch.name} [${ch.perm}]`);

        // Mapper les salons importants
        if (ch.name === 'logs')                                    result.logs        = created.id;
        if (ch.name === 'bienvenue' || ch.name === 'général')      result.welcome     = result.welcome ?? created.id;
        if (ch.name === 'ouvrir-un-ticket')                        result.ticketPanel = created.id;

        // Envoyer le panel ticket automatiquement
        if (ch.name === 'ouvrir-un-ticket') {
          await sleep(500);
          await sendTicketPanelToChannel(created, guild.id);
        }
      }
    } catch (e) {
      error(`Catégorie ${cat.name}:`, e.message);
    }
  }

  return result;
}

// ─── Construire les permission overwrites ──────────────────────────────────────
function buildOverwrites(guild, permType, roles) {
  const { ownerRoleId, adminRoleId, staffRoleId } = roles;
  const everyone = guild.roles.everyone.id;

  // Permissions courantes
  const SEND      = PermissionFlagsBits.SendMessages;
  const VIEW      = PermissionFlagsBits.ViewChannel;
  const REACT     = PermissionFlagsBits.AddReactions;
  const HISTORY   = PermissionFlagsBits.ReadMessageHistory;
  const MANAGE    = PermissionFlagsBits.ManageMessages;
  const EMBED     = PermissionFlagsBits.EmbedLinks;
  const ATTACH    = PermissionFlagsBits.AttachFiles;
  const CONNECT   = PermissionFlagsBits.Connect;
  const SPEAK     = PermissionFlagsBits.Speak;

  switch (permType) {

    // 📢 ANNONCES — membres : voir + réagir | staff : tout
    case 'announce':
      return [
        { id: everyone,    allow: [VIEW, REACT, HISTORY],            deny: [SEND] },
        ...(staffRoleId ? [{ id: staffRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
        ...(ownerRoleId && ownerRoleId !== staffRoleId ? [{ id: ownerRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
      ];

    // 👁️ LECTURE SEULE — membres : voir seulement, zéro réaction ni message
    case 'readOnly':
      return [
        { id: everyone,    allow: [VIEW, HISTORY],                   deny: [SEND, REACT] },
        ...(staffRoleId ? [{ id: staffRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
        ...(ownerRoleId && ownerRoleId !== staffRoleId ? [{ id: ownerRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
      ];

    // 💬 PUBLIC — tout le monde peut écrire
    case 'public':
      return [
        { id: everyone, allow: [VIEW, SEND, REACT, HISTORY, EMBED, ATTACH] },
      ];

    // 🔒 STAFF ONLY — invisible pour les membres
    case 'staffOnly':
      return [
        { id: everyone, deny: [VIEW] },
        ...(staffRoleId ? [{ id: staffRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
        ...(ownerRoleId && ownerRoleId !== staffRoleId ? [{ id: ownerRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
      ];

    // 🎫 TICKET PANEL — membres : voir + réagir | staff : tout (tickets créés en privé)
    case 'ticketPanel':
      return [
        { id: everyone,    allow: [VIEW, REACT, HISTORY],            deny: [SEND] },
        ...(staffRoleId ? [{ id: staffRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
        ...(ownerRoleId && ownerRoleId !== staffRoleId ? [{ id: ownerRoleId, allow: [VIEW, SEND, MANAGE, EMBED, ATTACH, REACT, HISTORY] }] : []),
      ];

    default:
      return [];
  }
}

// ─── Auto-envoyer le panel ticket ─────────────────────────────────────────────
async function sendTicketPanelToChannel(channel, guildId) {
  try {
    const { sendPanel } = require('../../modules/tickets/handler');
    await sendPanel(channel, guildId);
    info(`Panel ticket envoyé dans #${channel.name}`);
  } catch (e) {
    error('Panel ticket:', e.message);
  }
}

// ─── Icône de perm pour l'affichage ───────────────────────────────────────────
function permIcon(perm) {
  return { announce: '📢', readOnly: '👁️', public: '💬', staffOnly: '🔒', ticketPanel: '🎫' }[perm] ?? '❓';
}

module.exports = { data, execute, handleSetupInteraction };
