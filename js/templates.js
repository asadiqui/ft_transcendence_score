// Official Project Templates & Presets directly inspired by ft_transcendence v21.2 Chapter V

export const PROJECT_TEMPLATES = [
    {
        id: 'classic-pong',
        badge: { en: 'Official V.1 Example', fr: 'Exemple Officiel V.1' },
        accent: '#10b981',
        title: { en: 'Classic Multiplayer Pong', fr: 'Pong Multijoueur Classique' },
        desc: {
            en: 'The exact 14-point reference build from Chapter V.1: live Pong, remote play, tournaments, power-ups, AI opponent, OAuth, ORM & full-stack frameworks.',
            fr: 'La configuration exacte à 14 points du Chapitre V.1 : Pong en direct, jeu distant, tournois, power-ups, adversaire IA, OAuth, ORM et frameworks.'
        },
        moduleIds: [
            'gaming-web-game',
            'gaming-remote-players',
            'gaming-tournament',
            'gaming-customization',
            'user-standard',
            'user-oauth',
            'web-fullstack-frameworks',
            'web-orm',
            'ai-opponent'
        ]
    },
    {
        id: 'chess-arena',
        badge: { en: 'Gaming · 16 pts', fr: 'Jeu · 16 pts' },
        accent: '#3b82f6',
        title: { en: 'Online Chess Arena', fr: 'Arène d’Échecs en Ligne' },
        desc: {
            en: 'Real-time chess platform with ELO matchmaking, AI engine opponent, spectator mode, match history, WebSockets & full-stack stack.',
            fr: 'Plateforme d’échecs temps réel avec classement ELO, adversaire IA, mode spectateur, historique des matchs, WebSockets et frameworks.'
        },
        moduleIds: [
            'web-fullstack-frameworks',
            'web-realtime',
            'web-orm',
            'user-standard',
            'user-game-stats',
            'gaming-web-game',
            'gaming-remote-players',
            'gaming-spectator',
            'ai-opponent',
            'gaming-tournament'
        ]
    },
    {
        id: 'collab-workspace',
        badge: { en: 'Social & Collab · 14 pts', fr: 'Collab · 14 pts' },
        accent: '#8b5cf6',
        title: { en: 'Collaborative Workspace', fr: 'Espace de Travail Collaboratif' },
        desc: {
            en: 'Real-time document editing, organization workspaces, RBAC roles, team chat, notifications, file sharing & analytics.',
            fr: 'Édition collaborative temps réel, organisations, rôles RBAC, chat d’équipe, notifications, partage de fichiers et analytique.'
        },
        moduleIds: [
            'web-fullstack-frameworks',
            'web-realtime',
            'web-user-interaction',
            'web-realtime-collab',
            'web-notifications',
            'web-file-upload',
            'user-organizations',
            'user-permissions',
            'web-orm'
        ]
    },
    {
        id: 'social-network',
        badge: { en: 'Community · 14 pts', fr: 'Communauté · 14 pts' },
        accent: '#f43f5e',
        title: { en: 'Next-Gen Social Network', fr: 'Réseau Social Nouvelle Génération' },
        desc: {
            en: 'Profiles, friends, live feed, advanced chat, notifications, media uploads, AI content moderation, search & gamification.',
            fr: 'Profils, amis, fil temps réel, chat avancé, notifications, médias, modération IA, recherche avancée et gamification.'
        },
        moduleIds: [
            'web-fullstack-frameworks',
            'web-realtime',
            'web-user-interaction',
            'web-notifications',
            'web-file-upload',
            'web-advanced-search',
            'user-standard',
            'gaming-advanced-chat',
            'ai-moderation',
            'gaming-gamification'
        ]
    },
    {
        id: 'ai-knowledge-hub',
        badge: { en: 'AI & Data · 16 pts', fr: 'IA & Data · 16 pts' },
        accent: '#ec4899',
        title: { en: 'AI Knowledge & RAG Studio', fr: 'Studio IA & RAG Collaboratif' },
        desc: {
            en: 'Document-powered RAG assistant, streaming LLM interface, file uploads, organizations, public API, analytics dashboard & 2FA.',
            fr: 'Assistant RAG documentaire, interface LLM en streaming, gestion de fichiers, organisations, API publique, dashboard analytique et 2FA.'
        },
        moduleIds: [
            'web-fullstack-frameworks',
            'web-public-api',
            'web-file-upload',
            'web-orm',
            'user-standard',
            'user-2fa',
            'ai-rag',
            'ai-llm',
            'data-analytics-dashboard',
            'data-export-import'
        ]
    },
    {
        id: 'trading-3d-sim',
        badge: { en: 'Max Bonus + Buffer', fr: 'Bonus Max + Marge' },
        accent: '#f59e0b',
        title: { en: '3D Real-Time Arena + Full DevOps', fr: 'Arène 3D Temps Réel + DevOps Complet' },
        desc: {
            en: 'Full 14 mandatory + 5 bonus points: 3D multiplayer game, remote play, AI, tournaments, Prometheus/Grafana monitoring & WAF/Vault.',
            fr: 'Score complet 14 obligatoires + 5 bonus : jeu 3D multijoueur, jeu distant, IA, tournois, monitoring Prometheus/Grafana et WAF/Vault.'
        },
        moduleIds: [
            'web-fullstack-frameworks',
            'web-realtime',
            'web-orm',
            'user-standard',
            'user-oauth',
            'user-game-stats',
            'gaming-web-game',
            'gaming-remote-players',
            'gaming-3d',
            'gaming-tournament',
            'ai-opponent',
            'devops-monitoring',
            'sec-waf-vault'
        ]
    }
];
