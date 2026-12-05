// Official ft_transcendence v21.2 Categories, 55 Modules, Dependencies, and Mandatory Checklist
// Fully bilingual: English (en) & French (fr)

export const SUBJECT_VERSION = '21.2';
export const MANDATORY_TARGET = 14;
export const BONUS_MAX = 5;

export const TEAM_ROLES = [
    {
        id: 'po',
        code: 'PO',
        required: true,
        label: { en: 'Product Owner', fr: 'Product Owner (PO)' },
        short: { en: 'PO', fr: 'PO' },
        desc: {
            en: 'Defines product vision, maintains backlog, prioritizes features, validates work, and communicates with evaluators.',
            fr: 'Définit la vision produit, maintient le backlog, priorise les fonctionnalités, valide le travail et communique avec les évaluateurs.'
        }
    },
    {
        id: 'pm',
        code: 'PM',
        required: true,
        label: { en: 'Project Manager / Scrum Master', fr: 'Chef de projet / Scrum Master' },
        short: { en: 'PM', fr: 'PM' },
        desc: {
            en: 'Facilitates coordination, organizes meetings & deadlines, tracks progress, and removes blockers.',
            fr: 'Facilite la coordination, organise les réunions et échéances, suit l’avancement et lève les blocages.'
        }
    },
    {
        id: 'tl',
        code: 'TL',
        required: true,
        label: { en: 'Tech Lead / Architect', fr: 'Tech Lead / Architecte' },
        short: { en: 'Tech Lead', fr: 'Tech Lead' },
        desc: {
            en: 'Oversees technical architecture, stack decisions, code quality, best practices, and critical reviews.',
            fr: 'Supervise l’architecture technique, les choix de stack, la qualité du code, les bonnes pratiques et les revues critiques.'
        }
    },
    {
        id: 'dev',
        code: 'DEV',
        required: false,
        label: { en: 'Developer', fr: 'Développeur' },
        short: { en: 'Dev', fr: 'Dev' },
        desc: {
            en: 'Implements assigned features & modules, writes tests, conducts peer code reviews, and documents work.',
            fr: 'Implémente les fonctionnalités et modules assignés, écrit les tests, participe aux revues et documente son travail.'
        }
    }
];

export const STUDENT_COLORS = [
    { id: 'emerald', hex: '#10b981', softLight: 'rgba(16, 185, 129, 0.12)', softDark: 'rgba(16, 185, 129, 0.20)', textLight: '#047857', textDark: '#34d399', name: { en: 'Emerald', fr: 'Émeraude' } },
    { id: 'blue', hex: '#3b82f6', softLight: 'rgba(59, 130, 246, 0.12)', softDark: 'rgba(59, 130, 246, 0.20)', textLight: '#1d4ed8', textDark: '#60a5fa', name: { en: 'Cobalt', fr: 'Cobalt' } },
    { id: 'violet', hex: '#8b5cf6', softLight: 'rgba(139, 92, 246, 0.12)', softDark: 'rgba(139, 92, 246, 0.20)', textLight: '#6d28d9', textDark: '#a78bfa', name: { en: 'Violet', fr: 'Violet' } },
    { id: 'amber', hex: '#f59e0b', softLight: 'rgba(245, 158, 11, 0.14)', softDark: 'rgba(245, 158, 11, 0.20)', textLight: '#b45309', textDark: '#fbbf24', name: { en: 'Amber', fr: 'Ambre' } },
    { id: 'rose', hex: '#f43f5e', softLight: 'rgba(244, 63, 94, 0.12)', softDark: 'rgba(244, 63, 94, 0.20)', textLight: '#be123c', textDark: '#fb7185', name: { en: 'Rose', fr: 'Rose' } },
    { id: 'cyan', hex: '#06b6d4', softLight: 'rgba(6, 182, 212, 0.12)', softDark: 'rgba(6, 182, 212, 0.20)', textLight: '#0e7490', textDark: '#22d3ee', name: { en: 'Cyan', fr: 'Cyan' } },
    { id: 'indigo', hex: '#6366f1', softLight: 'rgba(99, 102, 241, 0.12)', softDark: 'rgba(99, 102, 241, 0.20)', textLight: '#4338ca', textDark: '#818cf8', name: { en: 'Indigo', fr: 'Indigo' } },
    { id: 'lime', hex: '#84cc16', softLight: 'rgba(132, 204, 22, 0.14)', softDark: 'rgba(132, 204, 22, 0.20)', textLight: '#4d7c0f', textDark: '#a3e635', name: { en: 'Lime', fr: 'Citron' } }
];

export const CATEGORIES = [
    {
        id: 'web',
        code: 'IV.1',
        icon: 'catWeb',
        accent: '#3b82f6',
        title: { en: 'Web', fr: 'Web' },
        subtitle: { en: 'Frameworks, real-time, APIs, UX & core architecture', fr: 'Frameworks, temps réel, API, UX et architecture cœur' },
        modules: [
            {
                id: 'web-fullstack-frameworks',
                type: 'Major',
                title: {
                    en: 'Use a framework for both the frontend and backend',
                    fr: 'Utiliser un framework pour le frontend et le backend'
                },
                desc: {
                    en: 'Frontend framework (React, Vue, Angular, Svelte…) + backend framework (Express, NestJS, Django, Fastify…), or a full-stack framework.',
                    fr: 'Framework frontend (React, Vue, Angular, Svelte…) + backend (Express, NestJS, Django, Fastify…), ou framework full-stack.'
                },
                details: {
                    en: [
                        'Use a frontend framework (React, Vue, Angular, Svelte, etc.).',
                        'Use a backend framework (Express, NestJS, Django, Flask, Ruby on Rails, etc.).',
                        'Full-stack frameworks (Next.js, Nuxt.js, SvelteKit) count as both if you use both their frontend and backend capabilities.'
                    ],
                    fr: [
                        'Utiliser un framework frontend (React, Vue, Angular, Svelte, etc.).',
                        'Utiliser un framework backend (Express, NestJS, Django, Flask, Ruby on Rails, etc.).',
                        'Les frameworks full-stack (Next.js, Nuxt.js, SvelteKit) comptent pour les deux si vous utilisez leurs capacités frontend et backend.'
                    ]
                },
                overlapsWith: ['web-frontend-framework', 'web-backend-framework']
            },
            {
                id: 'web-frontend-framework',
                type: 'Minor',
                title: {
                    en: 'Use a frontend framework',
                    fr: 'Utiliser un framework frontend'
                },
                desc: {
                    en: 'React, Vue, Angular, Svelte, etc. (Note: React counts as a framework in v21.2).',
                    fr: 'React, Vue, Angular, Svelte, etc. (Note : React compte comme framework en v21.2).'
                },
                details: {
                    en: [
                        'Use a structured frontend framework (React, Vue, Angular, Svelte, etc.).',
                        'Note from v21.2: jQuery, Lodash, and Axios are libraries, not frameworks. React is explicitly accepted as a framework.'
                    ],
                    fr: [
                        'Utiliser un framework frontend structuré (React, Vue, Angular, Svelte, etc.).',
                        'Note v21.2 : jQuery, Lodash et Axios sont des bibliothèques, pas des frameworks. React est explicitement accepté.'
                    ]
                },
                overlapsWith: ['web-fullstack-frameworks']
            },
            {
                id: 'web-backend-framework',
                type: 'Minor',
                title: {
                    en: 'Use a backend framework',
                    fr: 'Utiliser un framework backend'
                },
                desc: {
                    en: 'Express, Fastify, NestJS, Django, Flask, Ruby on Rails, etc.',
                    fr: 'Express, Fastify, NestJS, Django, Flask, Ruby on Rails, etc.'
                },
                details: {
                    en: [
                        'Use a backend framework providing structured architecture, routing, and ecosystem tooling (Express, Fastify, NestJS, Django, Flask, Rails, etc.).'
                    ],
                    fr: [
                        'Utiliser un framework backend offrant architecture structurée, routage et écosystème (Express, Fastify, NestJS, Django, Flask, Rails, etc.).'
                    ]
                },
                overlapsWith: ['web-fullstack-frameworks']
            },
            {
                id: 'web-realtime',
                type: 'Major',
                title: {
                    en: 'Implement real-time features using WebSockets',
                    fr: 'Fonctionnalités temps réel via WebSockets'
                },
                desc: {
                    en: 'Live updates across clients, graceful reconnect/disconnect, efficient broadcasting.',
                    fr: 'Mises à jour en direct entre clients, gestion propre des connexions/déconnexions, diffusion efficace.'
                },
                details: {
                    en: [
                        'Implement real-time features using WebSockets or similar technology.',
                        'Real-time updates across connected clients.',
                        'Handle connection and disconnection gracefully.',
                        'Efficient message broadcasting.'
                    ],
                    fr: [
                        'Implémenter des fonctionnalités temps réel avec WebSockets ou technologie équivalente.',
                        'Mises à jour en temps réel sur tous les clients connectés.',
                        'Gestion propre des connexions et déconnexions.',
                        'Diffusion efficace des messages.'
                    ]
                }
            },
            {
                id: 'web-user-interaction',
                type: 'Major',
                title: {
                    en: 'Allow users to interact with other users',
                    fr: 'Permettre aux utilisateurs d’interagir entre eux'
                },
                desc: {
                    en: 'Basic chat system, user profile pages, and a friends system.',
                    fr: 'Système de chat basique, pages de profil et système d’amis.'
                },
                details: {
                    en: [
                        'A basic chat system (send and receive messages between users).',
                        'A profile system (view user information).',
                        'A friends system (add/remove friends, view friends list).'
                    ],
                    fr: [
                        'Un système de chat basique (envoyer/recevoir des messages entre utilisateurs).',
                        'Un système de profil (consulter les informations d’un utilisateur).',
                        'Un système d’amis (ajouter/supprimer des amis, consulter la liste d’amis).'
                    ]
                }
            },
            {
                id: 'web-public-api',
                type: 'Major',
                title: {
                    en: 'Public API to interact with the database',
                    fr: 'API publique pour interagir avec la base de données'
                },
                desc: {
                    en: 'Secured API key, rate limiting, documentation, and at least 5 endpoints (GET/POST/PUT/DELETE).',
                    fr: 'Clé API sécurisée, rate limiting, documentation et au moins 5 endpoints (GET/POST/PUT/DELETE).'
                },
                details: {
                    en: [
                        'Expose a public API with a secured API key.',
                        'Implement rate limiting and complete API documentation.',
                        'Provide at least 5 endpoints covering GET /api/{...}, POST /api/{...}, PUT /api/{...}, and DELETE /api/{...}.'
                    ],
                    fr: [
                        'Exposer une API publique protégée par une clé API sécurisée.',
                        'Mettre en place le rate limiting et une documentation complète.',
                        'Fournir au moins 5 endpoints couvrant GET, POST, PUT et DELETE sur /api/{...}.'
                    ]
                }
            },
            {
                id: 'web-orm',
                type: 'Minor',
                title: {
                    en: 'Use an ORM for the database',
                    fr: 'Utiliser un ORM pour la base de données'
                },
                desc: {
                    en: 'Prisma, TypeORM, Drizzle, Sequelize, SQLAlchemy, Django ORM, etc.',
                    fr: 'Prisma, TypeORM, Drizzle, Sequelize, SQLAlchemy, Django ORM, etc.'
                },
                details: {
                    en: ['Use an Object-Relational Mapping (ORM) layer to manage database models, queries, and migrations cleanly.'],
                    fr: ['Utiliser un ORM (Object-Relational Mapping) pour gérer proprement les modèles, requêtes et migrations de la base de données.']
                }
            },
            {
                id: 'web-notifications',
                type: 'Minor',
                title: {
                    en: 'Complete notification system',
                    fr: 'Système de notifications complet'
                },
                desc: {
                    en: 'Notifications for all creation, update, and deletion actions.',
                    fr: 'Notifications pour toutes les actions de création, mise à jour et suppression.'
                },
                details: {
                    en: ['A complete notification system covering all creation, update, and deletion actions across the application.'],
                    fr: ['Un système complet de notifications couvrant toutes les actions de création, modification et suppression.']
                }
            },
            {
                id: 'web-realtime-collab',
                type: 'Minor',
                title: {
                    en: 'Real-time collaborative features',
                    fr: 'Fonctionnalités collaboratives en temps réel'
                },
                desc: {
                    en: 'Shared workspaces, live editing, collaborative drawing, etc.',
                    fr: 'Espaces partagés, édition en direct, dessin collaboratif, etc.'
                },
                details: {
                    en: ['Implement real-time collaborative features such as shared workspaces, live multi-user editing, or collaborative canvases.'],
                    fr: ['Implémenter des fonctionnalités collaboratives en temps réel : espaces partagés, édition simultanée ou tableau blanc collaboratif.']
                }
            },
            {
                id: 'web-ssr',
                type: 'Minor',
                title: {
                    en: 'Server-Side Rendering (SSR)',
                    fr: 'Rendu côté serveur (SSR)'
                },
                desc: {
                    en: 'Improved performance and SEO. Incompatible with ICP Blockchain backend.',
                    fr: 'Performances et SEO améliorés. Incompatible avec le backend Blockchain ICP.'
                },
                details: {
                    en: [
                        'Implement Server-Side Rendering (SSR) for improved initial load performance and SEO.',
                        'Constraint: Incompatible with the ICP (Internet Computer Protocol) backend module.'
                    ],
                    fr: [
                        'Implémenter le Server-Side Rendering (SSR) pour de meilleures performances et un meilleur SEO.',
                        'Contrainte : Incompatible avec le module backend ICP (Internet Computer Protocol).'
                    ]
                },
                incompatibleWith: ['blockchain-icp']
            },
            {
                id: 'web-pwa',
                type: 'Minor',
                title: {
                    en: 'Progressive Web App (PWA)',
                    fr: 'Progressive Web App (PWA)'
                },
                desc: {
                    en: 'Offline support, service worker caching, and installability.',
                    fr: 'Mode hors-ligne, service worker et installation sur appareil.'
                },
                details: {
                    en: ['Make the application a Progressive Web App (PWA) with offline support, manifest, and installability.'],
                    fr: ['Transformer l’application en Progressive Web App (PWA) avec support hors-ligne, manifeste et installabilité.']
                }
            },
            {
                id: 'web-design-system',
                type: 'Minor',
                title: {
                    en: 'Custom-made design system',
                    fr: 'Design system sur mesure'
                },
                desc: {
                    en: 'Reusable components (min 10), color palette, typography, and custom icons.',
                    fr: 'Composants réutilisables (min. 10), palette de couleurs, typographie et icônes.'
                },
                details: {
                    en: [
                        'Custom-made design system with reusable UI components.',
                        'Proper color palette, typography scale, and icons.',
                        'Minimum requirement: 10 reusable components.'
                    ],
                    fr: [
                        'Design system personnalisé avec composants UI réutilisables.',
                        'Palette de couleurs cohérente, échelle typographique et icônes.',
                        'Minimum requis : 10 composants réutilisables.'
                    ]
                }
            },
            {
                id: 'web-advanced-search',
                type: 'Minor',
                title: {
                    en: 'Advanced search functionality',
                    fr: 'Recherche avancée'
                },
                desc: {
                    en: 'Multi-criteria filters, sorting, and pagination.',
                    fr: 'Filtres multicritères, tri et pagination.'
                },
                details: {
                    en: ['Implement advanced search functionality supporting filters, sorting options, and proper pagination.'],
                    fr: ['Implémenter une recherche avancée avec filtres, options de tri et pagination.']
                }
            },
            {
                id: 'web-file-upload',
                type: 'Minor',
                title: {
                    en: 'File upload and management system',
                    fr: 'Système d’upload et gestion de fichiers'
                },
                desc: {
                    en: 'Multi-type uploads, client & server validation, secure storage, preview, progress bar, deletion.',
                    fr: 'Multi-formats, validation client/serveur, stockage sécurisé, aperçu, barre de progression et suppression.'
                },
                details: {
                    en: [
                        'Support multiple file types (images, documents, etc.).',
                        'Client-side and server-side validation (type, size, format).',
                        'Secure file storage with proper access control.',
                        'File preview functionality where applicable.',
                        'Progress indicators for uploads.',
                        'Ability to delete uploaded files.'
                    ],
                    fr: [
                        'Prise en charge de plusieurs types de fichiers (images, documents, etc.).',
                        'Validation côté client et serveur (type, taille, format).',
                        'Stockage sécurisé avec contrôle d’accès approprié.',
                        'Aperçu des fichiers lorsque applicable.',
                        'Indicateurs de progression lors de l’envoi.',
                        'Possibilité de supprimer les fichiers téléversés.'
                    ]
                }
            }
        ]
    },
    {
        id: 'accessibility',
        code: 'IV.2',
        icon: 'catA11y',
        accent: '#06b6d4',
        title: { en: 'Accessibility & Internationalization', fr: 'Accessibilité & Internationalisation' },
        subtitle: { en: 'WCAG compliance, i18n, RTL layouts & cross-browser support', fr: 'Conformité WCAG, i18n, mise en page RTL et multi-navigateurs' },
        modules: [
            {
                id: 'a11y-wcag',
                type: 'Major',
                title: {
                    en: 'Complete accessibility compliance (WCAG 2.1 AA)',
                    fr: 'Conformité accessibilité complète (WCAG 2.1 AA)'
                },
                desc: {
                    en: 'Screen reader support, full keyboard navigation, and assistive technologies.',
                    fr: 'Support lecteurs d’écran, navigation complète au clavier et technologies d’assistance.'
                },
                details: {
                    en: ['Complete WCAG 2.1 Level AA compliance with full screen reader support, keyboard navigation, ARIA semantics, and assistive technology compatibility.'],
                    fr: ['Conformité complète WCAG 2.1 niveau AA : lecteurs d’écran, navigation clavier intégrale, sémantique ARIA et technologies d’assistance.']
                }
            },
            {
                id: 'a11y-i18n',
                type: 'Minor',
                title: {
                    en: 'Support for multiple languages (min. 3)',
                    fr: 'Support multilingue (min. 3 langues)'
                },
                desc: {
                    en: 'Full i18n system, at least 3 complete translations, UI language switcher.',
                    fr: 'Système i18n complet, au moins 3 traductions intégrales, sélecteur de langue dans l’UI.'
                },
                details: {
                    en: [
                        'Implement an i18n (internationalization) system.',
                        'At least 3 complete language translations.',
                        'Language switcher accessible in the UI.',
                        'All user-facing text must be translatable.'
                    ],
                    fr: [
                        'Mettre en place un système i18n (internationalisation).',
                        'Au moins 3 langues traduites intégralement.',
                        'Sélecteur de langue dans l’interface.',
                        'Tous les textes visibles par l’utilisateur doivent être traduisibles.'
                    ]
                }
            },
            {
                id: 'a11y-rtl',
                type: 'Minor',
                title: {
                    en: 'Right-to-left (RTL) language support',
                    fr: 'Support des langues droite-à-gauche (RTL)'
                },
                desc: {
                    en: 'Arabic, Hebrew, etc. with complete layout mirroring and seamless LTR/RTL switching.',
                    fr: 'Arabe, hébreu, etc. avec mise en miroir complète du layout et bascule fluide LTR/RTL.'
                },
                details: {
                    en: [
                        'Support at least one RTL language (Arabic, Hebrew, etc.).',
                        'Complete layout mirroring (not just text direction).',
                        'RTL-specific UI adjustments where needed.',
                        'Seamless switching between LTR and RTL.'
                    ],
                    fr: [
                        'Supporter au moins une langue RTL (arabe, hébreu, etc.).',
                        'Miroir complet de la mise en page (pas uniquement la direction du texte).',
                        'Ajustements UI spécifiques au RTL si nécessaire.',
                        'Transition fluide entre LTR et RTL.'
                    ]
                }
            },
            {
                id: 'a11y-browsers',
                type: 'Minor',
                title: {
                    en: 'Support for additional browsers (min. 2)',
                    fr: 'Compatibilité navigateurs supplémentaires (min. 2)'
                },
                desc: {
                    en: 'Full compatibility with at least 2 browsers beyond Chrome (Firefox, Safari, Edge…).',
                    fr: 'Compatibilité complète sur au moins 2 navigateurs en plus de Chrome (Firefox, Safari, Edge…).'
                },
                details: {
                    en: [
                        'Full compatibility with at least 2 additional browsers (Firefox, Safari, Edge, etc.).',
                        'Test and fix all features in each browser.',
                        'Document any browser-specific limitations.',
                        'Consistent UI/UX across all supported browsers.'
                    ],
                    fr: [
                        'Compatibilité complète avec au moins 2 navigateurs supplémentaires (Firefox, Safari, Edge, etc.).',
                        'Tester et corriger toutes les fonctionnalités sur chaque navigateur.',
                        'Documenter les éventuelles limitations spécifiques.',
                        'UI/UX cohérente sur tous les navigateurs supportés.'
                    ]
                }
            }
        ]
    },
    {
        id: 'user-management',
        code: 'IV.3',
        icon: 'catUsers',
        accent: '#8b5cf6',
        title: { en: 'User Management', fr: 'Gestion des Utilisateurs' },
        subtitle: { en: 'Profiles, OAuth, 2FA, RBAC permissions & organizations', fr: 'Profils, OAuth, 2FA, permissions RBAC et organisations' },
        modules: [
            {
                id: 'user-standard',
                type: 'Major',
                title: {
                    en: 'Standard user management and authentication',
                    fr: 'Gestion utilisateur standard et authentification'
                },
                desc: {
                    en: 'Profile updates, avatar upload with default fallback, friends & live online status.',
                    fr: 'Édition du profil, upload d’avatar (avec défaut), amis et statut en ligne.'
                },
                details: {
                    en: [
                        'Users can update their profile information.',
                        'Users can upload an avatar (with a default avatar if none provided).',
                        'Users can add other users as friends and see their online status.',
                        'Users have a profile page displaying their information.'
                    ],
                    fr: [
                        'Les utilisateurs peuvent modifier leurs informations de profil.',
                        'Upload d’avatar personnalisé (avec un avatar par défaut si aucun fourni).',
                        'Ajout d’amis et affichage de leur statut en ligne.',
                        'Page de profil affichant les informations de l’utilisateur.'
                    ]
                }
            },
            {
                id: 'user-game-stats',
                type: 'Minor',
                title: {
                    en: 'Game statistics and match history',
                    fr: 'Statistiques de jeu et historique des matchs'
                },
                desc: {
                    en: 'Wins/losses, rank/level, 1v1 match history, achievements & leaderboard. Requires a game.',
                    fr: 'Victoires/défaites, rang/niveau, historique 1v1, succès et classement. Requiert un jeu.'
                },
                details: {
                    en: [
                        'Track user game statistics (wins, losses, ranking, level, etc.).',
                        'Display match history (1v1 games, dates, results, opponents).',
                        'Show achievements and progression.',
                        'Leaderboard integration.',
                        'Requires: At least one functional game module.'
                    ],
                    fr: [
                        'Suivi des statistiques (victoires, défaites, classement, niveau, etc.).',
                        'Affichage de l’historique des matchs (parties 1v1, dates, scores, adversaires).',
                        'Affichage des succès et de la progression.',
                        'Intégration d’un classement (leaderboard).',
                        'Prérequis : Au moins un module de jeu fonctionnel.'
                    ]
                },
                requires: ['gaming-web-game']
            },
            {
                id: 'user-oauth',
                type: 'Minor',
                title: {
                    en: 'Remote authentication with OAuth 2.0',
                    fr: 'Authentification distante OAuth 2.0'
                },
                desc: {
                    en: 'Sign in via 42, Google, GitHub, or another OAuth 2.0 provider.',
                    fr: 'Connexion via 42, Google, GitHub ou autre fournisseur OAuth 2.0.'
                },
                details: {
                    en: ['Implement remote authentication using OAuth 2.0 (Google, GitHub, 42 Intra, etc.).'],
                    fr: ['Implémenter l’authentification distante avec OAuth 2.0 (Google, GitHub, Intra 42, etc.).']
                }
            },
            {
                id: 'user-permissions',
                type: 'Major',
                title: {
                    en: 'Advanced permissions system (RBAC)',
                    fr: 'Système de permissions avancé (RBAC)'
                },
                desc: {
                    en: 'CRUD users, role management (admin, moderator, user, guest), role-specific views & actions.',
                    fr: 'CRUD utilisateurs, gestion des rôles (admin, modérateur, utilisateur, invité), vues et actions dédiées.'
                },
                details: {
                    en: [
                        'View, edit, and delete users (CRUD).',
                        'Roles management (admin, user, guest, moderator, etc.).',
                        'Different views and permitted actions based on user role.'
                    ],
                    fr: [
                        'Consulter, modifier et supprimer des utilisateurs (CRUD).',
                        'Gestion des rôles (admin, utilisateur, invité, modérateur, etc.).',
                        'Vues et actions différenciées selon le rôle de l’utilisateur.'
                    ]
                }
            },
            {
                id: 'user-organizations',
                type: 'Major',
                title: {
                    en: 'Organization system',
                    fr: 'Système d’organisations'
                },
                desc: {
                    en: 'Create/edit/delete organizations, add/remove members, org-scoped actions (min. CRU).',
                    fr: 'Créer/éditer/supprimer des organisations, gérer les membres, actions dédiées (min. CRU).'
                },
                details: {
                    en: [
                        'Create, edit, and delete organizations.',
                        'Add users to organizations and remove users from organizations.',
                        'View organizations and allow users to perform specific actions within an organization (minimum: create, read, update).'
                    ],
                    fr: [
                        'Créer, modifier et supprimer des organisations.',
                        'Ajouter et retirer des membres d’une organisation.',
                        'Consulter les organisations et autoriser des actions dédiées (minimum : créer, lire, modifier).'
                    ]
                }
            },
            {
                id: 'user-2fa',
                type: 'Minor',
                title: {
                    en: 'Complete Two-Factor Authentication (2FA)',
                    fr: 'Authentification à deux facteurs (2FA) complète'
                },
                desc: {
                    en: 'TOTP authenticator app, QR setup, verification & recovery flow.',
                    fr: 'Application TOTP, configuration QR code, vérification et récupération.'
                },
                details: {
                    en: ['Implement a complete 2FA (Two-Factor Authentication) system for users.'],
                    fr: ['Implémenter un système complet de double authentification (2FA) pour les utilisateurs.']
                }
            },
            {
                id: 'user-analytics',
                type: 'Minor',
                title: {
                    en: 'User activity analytics & insights dashboard',
                    fr: 'Tableau de bord d’analyse d’activité utilisateur'
                },
                desc: {
                    en: 'Activity tracking, engagement metrics, and insights dashboard.',
                    fr: 'Suivi de l’activité, métriques d’engagement et tableau d’insights.'
                },
                details: {
                    en: ['Provide a dedicated user activity analytics and insights dashboard.'],
                    fr: ['Fournir un tableau de bord analytique de l’activité et des comportements utilisateurs.']
                }
            }
        ]
    },
    {
        id: 'ai',
        code: 'IV.4',
        icon: 'catAi',
        accent: '#ec4899',
        title: { en: 'Artificial Intelligence', fr: 'Intelligence Artificielle' },
        subtitle: { en: 'Game AI, RAG, LLMs, ML recommendations & vision/speech', fr: 'IA de jeu, RAG, LLM, recommandations ML et vision/voix' },
        modules: [
            {
                id: 'ai-opponent',
                type: 'Major',
                title: {
                    en: 'AI Opponent for games',
                    fr: 'Adversaire IA pour les jeux'
                },
                desc: {
                    en: 'Challenging human-like AI capable of winning & using game options. Requires a game.',
                    fr: 'IA réaliste et compétitive capable de gagner et d’utiliser les options du jeu. Requiert un jeu.'
                },
                details: {
                    en: [
                        'The AI must be challenging and able to win occasionally.',
                        'The AI should simulate human-like behavior (not perfect play).',
                        'If you implement game customization options, the AI must be able to use them.',
                        'You must be able to explain your AI implementation during evaluation.',
                        'Requires: At least one functional game module.'
                    ],
                    fr: [
                        'L’IA doit être stimulante et capable de gagner occasionnellement.',
                        'Elle doit simuler un comportement humain (jeu non parfait).',
                        'Si des options de personnalisation existent, l’IA doit pouvoir les utiliser.',
                        'Vous devez pouvoir expliquer l’implémentation de l’IA lors de l’évaluation.',
                        'Prérequis : Au moins un module de jeu fonctionnel.'
                    ]
                },
                requires: ['gaming-web-game']
            },
            {
                id: 'ai-rag',
                type: 'Major',
                title: {
                    en: 'Complete RAG (Retrieval-Augmented Generation) system',
                    fr: 'Système RAG (Retrieval-Augmented Generation) complet'
                },
                desc: {
                    en: 'Query a large dataset with proper context retrieval and grounded response generation.',
                    fr: 'Interroger un large jeu de données avec récupération de contexte et génération pertinente.'
                },
                details: {
                    en: [
                        'Interact with a large dataset of information.',
                        'Users can ask questions and receive relevant, grounded answers.',
                        'Implement proper context retrieval and response generation.'
                    ],
                    fr: [
                        'Interagir avec un jeu de données conséquent.',
                        'Permettre aux utilisateurs de poser des questions et d’obtenir des réponses pertinentes.',
                        'Implémenter correctement la récupération de contexte et la génération.'
                    ]
                }
            },
            {
                id: 'ai-llm',
                type: 'Major',
                title: {
                    en: 'Complete LLM system interface',
                    fr: 'Interface complète de système LLM'
                },
                desc: {
                    en: 'Generate text and/or images with streaming responses, error handling, and rate limiting.',
                    fr: 'Génération de texte et/ou images avec streaming, gestion d’erreurs et rate limiting.'
                },
                details: {
                    en: [
                        'Generate text and/or images based on user input.',
                        'Handle streaming responses properly.',
                        'Implement robust error handling and rate limiting.'
                    ],
                    fr: [
                        'Générer du texte et/ou des images à partir des entrées utilisateur.',
                        'Gérer proprement le streaming des réponses.',
                        'Implémenter la gestion des erreurs et le rate limiting.'
                    ]
                }
            },
            {
                id: 'ai-recommendations',
                type: 'Major',
                title: {
                    en: 'Recommendation system using machine learning',
                    fr: 'Système de recommandation par Machine Learning'
                },
                desc: {
                    en: 'Personalized suggestions via collaborative or content-based filtering improving over time.',
                    fr: 'Recommandations personnalisées (filtrage collaboratif ou contenu) s’améliorant dans le temps.'
                },
                details: {
                    en: [
                        'Personalized recommendations based on user behavior.',
                        'Collaborative filtering or content-based filtering.',
                        'Continuously improve recommendations over time.'
                    ],
                    fr: [
                        'Recommandations personnalisées basées sur le comportement utilisateur.',
                        'Filtrage collaboratif ou basé sur le contenu.',
                        'Amélioration continue des recommandations au fil du temps.'
                    ]
                }
            },
            {
                id: 'ai-moderation',
                type: 'Minor',
                title: {
                    en: 'Content moderation AI',
                    fr: 'IA de modération de contenu'
                },
                desc: {
                    en: 'Auto moderation, auto deletion, and automated warnings for user content.',
                    fr: 'Modération automatique, suppression automatique et avertissements sur les contenus.'
                },
                details: {
                    en: ['Automated AI content moderation supporting auto-moderation, auto-deletion, auto-warnings, etc.'],
                    fr: ['Modération automatique par IA : filtrage, suppression automatique, avertissements, etc.']
                }
            },
            {
                id: 'ai-voice',
                type: 'Minor',
                title: {
                    en: 'Voice / speech integration',
                    fr: 'Intégration vocale / reconnaissance & synthèse'
                },
                desc: {
                    en: 'Speech-to-text or text-to-speech for accessibility or interactive commands.',
                    fr: 'Reconnaissance ou synthèse vocale pour l’accessibilité ou les interactions.'
                },
                details: {
                    en: ['Integrate voice/speech capabilities for accessibility or user interaction.'],
                    fr: ['Intégrer des fonctionnalités vocales pour l’accessibilité ou l’interaction utilisateur.']
                }
            },
            {
                id: 'ai-sentiment',
                type: 'Minor',
                title: {
                    en: 'Sentiment analysis for user-generated content',
                    fr: 'Analyse de sentiment sur le contenu utilisateur'
                },
                desc: {
                    en: 'Classify and surface emotional tone across posts, chats, or reviews.',
                    fr: 'Analyser et qualifier la tonalité des messages, commentaires ou avis.'
                },
                details: {
                    en: ['Perform automated sentiment analysis on user-generated content.'],
                    fr: ['Effectuer une analyse de sentiment automatique sur les contenus générés par les utilisateurs.']
                }
            },
            {
                id: 'ai-image-rec',
                type: 'Minor',
                title: {
                    en: 'Image recognition and tagging system',
                    fr: 'Reconnaissance d’images et tagging automatique'
                },
                desc: {
                    en: 'Automatically detect objects/labels and tag uploaded images.',
                    fr: 'Détecter automatiquement les éléments et étiqueter les images téléversées.'
                },
                details: {
                    en: ['Implement an automated image recognition and tagging pipeline.'],
                    fr: ['Implémenter un système automatique de reconnaissance et d’étiquetage d’images.']
                }
            }
        ]
    },
    {
        id: 'cybersecurity',
        code: 'IV.5',
        icon: 'catSec',
        accent: '#ef4444',
        title: { en: 'Cybersecurity', fr: 'Cybersécurité' },
        subtitle: { en: 'Hardened WAF protection & isolated secrets management', fr: 'WAF durci et gestion isolée des secrets' },
        modules: [
            {
                id: 'sec-waf-vault',
                type: 'Major',
                title: {
                    en: 'Hardened WAF/ModSecurity + HashiCorp Vault',
                    fr: 'WAF/ModSecurity durci + HashiCorp Vault'
                },
                desc: {
                    en: 'Strict ModSecurity/WAF ruleset paired with encrypted, isolated Vault secrets management.',
                    fr: 'Configuration stricte ModSecurity/WAF couplée à la gestion chiffrée et isolée des secrets via Vault.'
                },
                details: {
                    en: [
                        'Configure a strict, hardened ModSecurity / Web Application Firewall (WAF).',
                        'Manage all secrets in HashiCorp Vault (API keys, credentials, environment variables), encrypted and properly isolated.'
                    ],
                    fr: [
                        'Configurer un WAF / ModSecurity strict et durci.',
                        'Gérer tous les secrets dans HashiCorp Vault (clés API, identifiants, variables d’environnement) de manière chiffrée et isolée.'
                    ]
                }
            }
        ]
    },
    {
        id: 'gaming',
        code: 'IV.6',
        icon: 'catGaming',
        accent: '#10b981',
        title: { en: 'Gaming & User Experience', fr: 'Jeux & Expérience Utilisateur' },
        subtitle: { en: 'Multiplayer games, 3D graphics, tournaments, chat & gamification', fr: 'Jeux multijoueurs, 3D, tournois, chat avancé et gamification' },
        modules: [
            {
                id: 'gaming-web-game',
                type: 'Major',
                title: {
                    en: 'Complete web-based multiplayer game',
                    fr: 'Jeu web multijoueur complet'
                },
                desc: {
                    en: 'Live matches (Pong, Chess, Card games, etc.) with clear rules and win/loss conditions (2D or 3D).',
                    fr: 'Matchs en direct (Pong, Échecs, Cartes, etc.) avec règles claires et conditions de victoire/défaite (2D ou 3D).'
                },
                details: {
                    en: [
                        'Real-time multiplayer web-based game (e.g., Pong, Chess, Tic-Tac-Toe, Card games, etc.).',
                        'Players must be able to play live matches against each other.',
                        'Clear rules and win/loss conditions.',
                        'Can be 2D or 3D.'
                    ],
                    fr: [
                        'Jeu web multijoueur temps réel (Pong, Échecs, Morpion, jeux de cartes, etc.).',
                        'Les joueurs doivent pouvoir disputer des matchs en direct.',
                        'Règles claires et conditions de victoire/défaite.',
                        'Rendu 2D ou 3D.'
                    ]
                }
            },
            {
                id: 'gaming-remote-players',
                type: 'Major',
                title: {
                    en: 'Remote players (separate computers)',
                    fr: 'Joueurs distants (ordinateurs séparés)'
                },
                desc: {
                    en: 'Real-time play across devices with latency handling, graceful disconnects & reconnection logic.',
                    fr: 'Jeu en temps réel à distance avec gestion de latence, déconnexions propres et reconnexion.'
                },
                details: {
                    en: [
                        'Enable two players on separate computers to play the same game in real-time.',
                        'Handle network latency and disconnections gracefully.',
                        'Provide a smooth user experience for remote gameplay.',
                        'Implement reconnection logic.'
                    ],
                    fr: [
                        'Permettre à deux joueurs sur des ordinateurs distincts de jouer ensemble en temps réel.',
                        'Gérer proprement la latence réseau et les déconnexions.',
                        'Offrir une expérience fluide pour le jeu à distance.',
                        'Implémenter une logique de reconnexion.'
                    ]
                },
                recommends: ['gaming-web-game']
            },
            {
                id: 'gaming-multiplayer-3plus',
                type: 'Major',
                title: {
                    en: 'Multiplayer game (more than 2 players)',
                    fr: 'Jeu multijoueur (plus de 2 joueurs)'
                },
                desc: {
                    en: '3+ simultaneous players with fair mechanics and synchronization. Requires a game.',
                    fr: '3 joueurs ou plus simultanément avec mécanique équitable et synchronisation. Requiert un jeu.'
                },
                details: {
                    en: [
                        'Support three or more players simultaneously.',
                        'Fair gameplay mechanics for all participants.',
                        'Proper synchronization across all clients.',
                        'Requires: At least one functional game.'
                    ],
                    fr: [
                        'Supporter trois joueurs ou plus simultanément.',
                        'Mécaniques de jeu équitables pour tous les participants.',
                        'Synchronisation fiable entre tous les clients.',
                        'Prérequis : Au moins un jeu fonctionnel.'
                    ]
                },
                requires: ['gaming-web-game']
            },
            {
                id: 'gaming-second-game',
                type: 'Major',
                title: {
                    en: 'Add another game with history & matchmaking',
                    fr: 'Ajouter un second jeu avec historique et matchmaking'
                },
                desc: {
                    en: 'A second distinct game with stats tracking and matchmaking. Requires a first game.',
                    fr: 'Un second jeu distinct avec statistiques et matchmaking. Requiert un premier jeu.'
                },
                details: {
                    en: [
                        'Implement a second distinct game.',
                        'Track user history and statistics for this game.',
                        'Implement a matchmaking system.',
                        'Maintain performance and responsiveness.',
                        'Requires: A functional first web-based game.'
                    ],
                    fr: [
                        'Implémenter un second jeu distinct.',
                        'Suivre l’historique et les statistiques utilisateurs pour ce jeu.',
                        'Implémenter un système de matchmaking.',
                        'Maintenir performances et réactivité.',
                        'Prérequis : Un premier jeu web fonctionnel.'
                    ]
                },
                requires: ['gaming-web-game']
            },
            {
                id: 'gaming-3d',
                type: 'Major',
                title: {
                    en: 'Advanced 3D graphics (Three.js / Babylon.js)',
                    fr: 'Graphismes 3D avancés (Three.js / Babylon.js)'
                },
                desc: {
                    en: 'Immersive 3D scene, advanced rendering techniques, smooth performance & interaction.',
                    fr: 'Environnement 3D immersif, rendu avancé, fluidité et interactions utilisateur.'
                },
                details: {
                    en: [
                        'Implement advanced 3D graphics using a library like Three.js or Babylon.js.',
                        'Create an immersive 3D environment.',
                        'Implement advanced rendering techniques.',
                        'Ensure smooth performance and responsive user interaction.'
                    ],
                    fr: [
                        'Utiliser une bibliothèque 3D telle que Three.js ou Babylon.js.',
                        'Créer un environnement 3D immersif.',
                        'Implémenter des techniques de rendu avancées.',
                        'Garantir une fluidité et une interaction soignée.'
                    ]
                }
            },
            {
                id: 'gaming-advanced-chat',
                type: 'Minor',
                title: {
                    en: 'Advanced chat features',
                    fr: 'Fonctionnalités de chat avancées'
                },
                desc: {
                    en: 'Block users, game invites, tournament alerts, profile links, persistence, typing & read receipts.',
                    fr: 'Blocage, invitations de jeu, alertes tournoi, profils, persistance, frappe en cours et accusés de lecture.'
                },
                details: {
                    en: [
                        'Block users from messaging you.',
                        'Invite users to play games directly from chat (requires a game).',
                        'Game/tournament notifications in chat (requires a game).',
                        'Access user profiles directly from chat.',
                        'Persistent chat history, typing indicators, and read receipts.',
                        'Requires: "Allow users to interact" (basic chat).'
                    ],
                    fr: [
                        'Bloquer des utilisateurs dans le chat.',
                        'Inviter des joueurs directement depuis le chat (requiert un jeu).',
                        'Notifications de parties/tournois dans le chat (requiert un jeu).',
                        'Accès aux profils utilisateurs depuis le chat.',
                        'Historique persistant, indicateurs de frappe et accusés de lecture.',
                        'Prérequis : Module « Interactions utilisateurs » (chat basique).'
                    ]
                },
                requires: ['web-user-interaction'],
                recommends: ['gaming-web-game']
            },
            {
                id: 'gaming-tournament',
                type: 'Minor',
                title: {
                    en: 'Tournament system',
                    fr: 'Système de tournois'
                },
                desc: {
                    en: 'Brackets, clear matchup order, matchmaking, and tournament registration. Requires a game.',
                    fr: 'Arbre de tournoi, ordre des matchs, matchmaking et inscriptions. Requiert un jeu.'
                },
                details: {
                    en: [
                        'Clear matchup order and bracket system.',
                        'Track who plays against whom.',
                        'Matchmaking system for tournament participants.',
                        'Tournament registration and management.',
                        'Requires: At least one functional game.'
                    ],
                    fr: [
                        'Ordre des rencontres clair et arbre de tournoi (brackets).',
                        'Suivi des confrontations entre participants.',
                        'Système de matchmaking pour les participants.',
                        'Inscription et gestion des tournois.',
                        'Prérequis : Au moins un jeu fonctionnel.'
                    ]
                },
                requires: ['gaming-web-game']
            },
            {
                id: 'gaming-customization',
                type: 'Minor',
                title: {
                    en: 'Game customization options',
                    fr: 'Options de personnalisation du jeu'
                },
                desc: {
                    en: 'Power-ups, maps/themes, custom settings, and default presets. Requires a game.',
                    fr: 'Power-ups, cartes/thèmes, paramètres ajustables et réglages par défaut. Requiert un jeu.'
                },
                details: {
                    en: [
                        'Power-ups, attacks, or special abilities.',
                        'Different maps or visual themes.',
                        'Customizable game settings.',
                        'Default options must remain available.',
                        'Requires: At least one functional game.'
                    ],
                    fr: [
                        'Power-ups, attaques ou capacités spéciales.',
                        'Différentes cartes ou thèmes visuels.',
                        'Paramètres de jeu personnalisables.',
                        'Des options par défaut doivent rester disponibles.',
                        'Prérequis : Au moins un jeu fonctionnel.'
                    ]
                },
                requires: ['gaming-web-game']
            },
            {
                id: 'gaming-gamification',
                type: 'Minor',
                title: {
                    en: 'Gamification system',
                    fr: 'Système de gamification'
                },
                desc: {
                    en: 'Persistent system with at least 3 features: achievements, badges, leaderboards, XP/levels, challenges, rewards.',
                    fr: 'Système persistant avec min. 3 mécaniques : succès, badges, classements, XP/niveaux, défis, récompenses.'
                },
                details: {
                    en: [
                        'Implement at least 3 of: achievements, badges, leaderboards, XP/level system, daily challenges, rewards.',
                        'Must be persistent (stored in database).',
                        'Visual feedback (notifications, progress bars, etc.) and clear progression rules.',
                        'Tip from v21.2: Focus on quality — 3 polished features beat 6 shallow ones.'
                    ],
                    fr: [
                        'Implémenter au moins 3 éléments : succès, badges, classements, système XP/niveaux, défis quotidiens, récompenses.',
                        'Persistance complète en base de données.',
                        'Retours visuels (notifications, barres de progression) et règles claires.',
                        'Conseil v21.2 : Privilégiez la qualité — 3 mécaniques abouties valent mieux que 6 bâclées.'
                    ]
                }
            },
            {
                id: 'gaming-spectator',
                type: 'Minor',
                title: {
                    en: 'Spectator mode for games',
                    fr: 'Mode spectateur pour les jeux'
                },
                desc: {
                    en: 'Watch live ongoing matches with real-time updates (optional spectator chat). Requires a game.',
                    fr: 'Regarder les matchs en cours avec mises à jour temps réel (chat spectateur optionnel). Requiert un jeu.'
                },
                details: {
                    en: [
                        'Allow users to watch ongoing games live.',
                        'Real-time updates for spectators.',
                        'Optional: dedicated spectator chat.',
                        'Requires: At least one functional game.'
                    ],
                    fr: [
                        'Permettre aux utilisateurs de regarder les matchs en cours en direct.',
                        'Mises à jour temps réel pour les spectateurs.',
                        'Optionnel : chat réservé aux spectateurs.',
                        'Prérequis : Au moins un jeu fonctionnel.'
                    ]
                },
                requires: ['gaming-web-game']
            }
        ]
    },
    {
        id: 'devops',
        code: 'IV.7',
        icon: 'catDevops',
        accent: '#f59e0b',
        title: { en: 'DevOps', fr: 'DevOps' },
        subtitle: { en: 'ELK logs, Prometheus/Grafana monitoring, microservices & DR', fr: 'Logs ELK, monitoring Prometheus/Grafana, microservices et reprise' },
        modules: [
            {
                id: 'devops-elk',
                type: 'Major',
                title: {
                    en: 'Log management with ELK Stack',
                    fr: 'Gestion des logs avec la stack ELK'
                },
                desc: {
                    en: 'Elasticsearch, Logstash, Kibana dashboards, retention policies & secured access.',
                    fr: 'Elasticsearch, Logstash, tableaux de bord Kibana, rétention et accès sécurisé.'
                },
                details: {
                    en: [
                        'Elasticsearch to store and index logs.',
                        'Logstash to collect and transform logs.',
                        'Kibana for visualization and dashboards.',
                        'Implement log retention and archiving policies.',
                        'Secure access to all components.'
                    ],
                    fr: [
                        'Elasticsearch pour stocker et indexer les logs.',
                        'Logstash pour collecter et transformer les logs.',
                        'Kibana pour la visualisation et les dashboards.',
                        'Politiques de rétention et d’archivage des logs.',
                        'Accès sécurisé à tous les composants.'
                    ]
                }
            },
            {
                id: 'devops-monitoring',
                type: 'Major',
                title: {
                    en: 'Monitoring with Prometheus & Grafana',
                    fr: 'Monitoring avec Prometheus & Grafana'
                },
                desc: {
                    en: 'Metrics collection, exporters, custom Grafana dashboards, alerting rules & secured access.',
                    fr: 'Collecte de métriques, exporters, dashboards Grafana personnalisés, alertes et sécurité.'
                },
                details: {
                    en: [
                        'Set up Prometheus to collect metrics.',
                        'Configure exporters and service integrations.',
                        'Create custom Grafana dashboards.',
                        'Set up alerting rules and secure access to Grafana.'
                    ],
                    fr: [
                        'Configurer Prometheus pour la collecte de métriques.',
                        'Déployer les exporters et intégrations.',
                        'Créer des tableaux de bord Grafana sur mesure.',
                        'Configurer des règles d’alerte et sécuriser l’accès à Grafana.'
                    ]
                }
            },
            {
                id: 'devops-microservices',
                type: 'Major',
                title: {
                    en: 'Backend as microservices',
                    fr: 'Backend en microservices'
                },
                desc: {
                    en: 'Loosely-coupled single-responsibility services communicating via REST APIs or message queues.',
                    fr: 'Services faiblement couplés à responsabilité unique communiquant par REST ou queues de messages.'
                },
                details: {
                    en: [
                        'Design loosely-coupled services with clear interfaces.',
                        'Use REST APIs or message queues for inter-service communication.',
                        'Each service must have a clear single responsibility.'
                    ],
                    fr: [
                        'Concevoir des services faiblement couplés aux interfaces claires.',
                        'Utiliser des API REST ou des files de messages pour la communication.',
                        'Chaque service doit avoir une responsabilité unique.'
                    ]
                }
            },
            {
                id: 'devops-health',
                type: 'Minor',
                title: {
                    en: 'Health check, status page & disaster recovery',
                    fr: 'Health check, page de statut et reprise après sinistre'
                },
                desc: {
                    en: 'Automated health checks, status page, scheduled backups & disaster recovery procedures.',
                    fr: 'Vérifications de santé, page de statut, sauvegardes automatisées et plan de reprise.'
                },
                details: {
                    en: ['Build a health check and status page system complete with automated backups and documented disaster recovery procedures.'],
                    fr: ['Déployer un système de health checks et page de statut avec sauvegardes automatisées et procédures de reprise après sinistre.']
                }
            }
        ]
    },
    {
        id: 'data',
        code: 'IV.8',
        icon: 'catData',
        accent: '#6366f1',
        title: { en: 'Data & Analytics', fr: 'Données & Analytique' },
        subtitle: { en: 'Interactive dashboards, bulk import/export & GDPR compliance', fr: 'Dashboards interactifs, import/export et conformité RGPD' },
        modules: [
            {
                id: 'data-analytics-dashboard',
                type: 'Major',
                title: {
                    en: 'Advanced analytics dashboard with data visualization',
                    fr: 'Tableau de bord analytique avancé avec visualisations'
                },
                desc: {
                    en: 'Interactive charts (line, bar, pie…), real-time updates, PDF/CSV export, date ranges & filters.',
                    fr: 'Graphiques interactifs (courbes, barres, camemberts…), temps réel, export PDF/CSV, plages de dates et filtres.'
                },
                details: {
                    en: [
                        'Interactive charts and graphs (line, bar, pie, etc.).',
                        'Real-time data updates.',
                        'Export functionality (PDF, CSV, etc.).',
                        'Customizable date ranges and filters.'
                    ],
                    fr: [
                        'Graphiques interactifs (lignes, barres, secteurs, etc.).',
                        'Mises à jour des données en temps réel.',
                        'Exportation (PDF, CSV, etc.).',
                        'Plages de dates et filtres personnalisables.'
                    ]
                }
            },
            {
                id: 'data-export-import',
                type: 'Minor',
                title: {
                    en: 'Data export and import functionality',
                    fr: 'Exportation et importation de données'
                },
                desc: {
                    en: 'Multi-format export (JSON, CSV, XML…), validated imports & bulk operations.',
                    fr: 'Export multi-formats (JSON, CSV, XML…), imports validés et opérations en masse.'
                },
                details: {
                    en: [
                        'Export data in multiple formats (JSON, CSV, XML, etc.).',
                        'Import data with strict schema/type validation.',
                        'Support bulk operations.'
                    ],
                    fr: [
                        'Exporter les données en plusieurs formats (JSON, CSV, XML, etc.).',
                        'Importer des données avec validation rigoureuse.',
                        'Supporter les opérations en masse (bulk).'
                    ]
                }
            },
            {
                id: 'data-gdpr',
                type: 'Minor',
                title: {
                    en: 'GDPR compliance features',
                    fr: 'Fonctionnalités de conformité RGPD'
                },
                desc: {
                    en: 'Data request, confirmed deletion, readable export & confirmation emails.',
                    fr: 'Demande d’accès aux données, suppression confirmée, export lisible et e-mails de confirmation.'
                },
                details: {
                    en: [
                        'Allow users to request their personal data.',
                        'Data deletion flow with explicit confirmation.',
                        'Export user data in a human-readable format.',
                        'Send confirmation emails for data operations.'
                    ],
                    fr: [
                        'Permettre aux utilisateurs de demander leurs données personnelles.',
                        'Suppression de données avec confirmation explicite.',
                        'Export des données utilisateur dans un format lisible.',
                        'Envoi d’e-mails de confirmation pour les opérations sur les données.'
                    ]
                }
            }
        ]
    },
    {
        id: 'blockchain',
        code: 'IV.9',
        icon: 'catChain',
        accent: '#14b8a6',
        title: { en: 'Blockchain', fr: 'Blockchain' },
        subtitle: { en: 'Avalanche + Solidity smart contracts & ICP blockchain backend', fr: 'Smart contracts Avalanche + Solidity et backend ICP' },
        modules: [
            {
                id: 'blockchain-scores',
                type: 'Major',
                title: {
                    en: 'Store tournament scores on the Blockchain',
                    fr: 'Stocker les scores de tournoi sur la Blockchain'
                },
                desc: {
                    en: 'Avalanche test blockchain + Solidity smart contracts ensuring immutable score integrity.',
                    fr: 'Blockchain de test Avalanche + smart contracts Solidity garantissant l’immuabilité des scores.'
                },
                details: {
                    en: [
                        'Use Avalanche and Solidity smart contracts on a test blockchain.',
                        'Implement smart contracts to record, manage, and retrieve tournament scores.',
                        'Ensure data integrity and immutability.'
                    ],
                    fr: [
                        'Utiliser Avalanche et des smart contracts Solidity sur un réseau de test.',
                        'Enregistrer, gérer et consulter les scores de tournois via smart contracts.',
                        'Garantir l’intégrité et l’immuabilité des données.'
                    ]
                },
                recommends: ['gaming-tournament']
            },
            {
                id: 'blockchain-icp',
                type: 'Minor',
                title: {
                    en: 'ICP (Internet Computer Protocol) Backend',
                    fr: 'Backend ICP (Internet Computer Protocol)'
                },
                desc: {
                    en: 'Run backend canisters on the ICP blockchain. Incompatible with SSR.',
                    fr: 'Exécuter le backend sur la blockchain ICP. Incompatible avec SSR.'
                },
                details: {
                    en: [
                        'Use ICP (Internet Computer Protocol) for a backend running on a blockchain.',
                        'Constraint: Incompatible with Server-Side Rendering (SSR).'
                    ],
                    fr: [
                        'Utiliser ICP (Internet Computer Protocol) pour exécuter le backend sur une blockchain.',
                        'Contrainte : Incompatible avec le module Server-Side Rendering (SSR).'
                    ]
                },
                incompatibleWith: ['web-ssr']
            }
        ]
    },
    {
        id: 'choice',
        code: 'IV.10',
        icon: 'catChoice',
        accent: '#a855f7',
        title: { en: 'Modules of Choice', fr: 'Modules au Choix' },
        subtitle: { en: 'Custom high-value modules justified in your README.md', fr: 'Modules personnalisés à forte valeur justifiés dans le README.md' },
        allowCustomAdd: true,
        modules: [
            {
                id: 'custom-major-1',
                type: 'Major',
                isCustom: true,
                title: {
                    en: 'Custom Major Module',
                    fr: 'Module Majeur Personnalisé'
                },
                desc: {
                    en: 'Substantial technical complexity not listed above. Requires full justification in README.md.',
                    fr: 'Complexité technique substantielle hors liste. Requiert une justification complète dans le README.md.'
                },
                details: {
                    en: [
                        'Must be substantial, creative, relevant, and demonstrate real technical complexity.',
                        'Provide justification in README.md: why chosen, technical challenges solved, value added, and why it merits Major (2 pts) status.',
                        'Trivial features or shortcuts will be rejected during evaluation.'
                    ],
                    fr: [
                        'Doit être substantiel, créatif, pertinent et démontrer une vraie complexité technique.',
                        'Justifier dans le README.md : raison du choix, défis techniques, valeur ajoutée et mérite du statut Majeur (2 pts).',
                        'Les fonctionnalités triviales ou raccourcis entraînent un rejet à l’évaluation.'
                    ]
                }
            },
            {
                id: 'custom-minor-1',
                type: 'Minor',
                isCustom: true,
                title: {
                    en: 'Custom Minor Module',
                    fr: 'Module Mineur Personnalisé'
                },
                desc: {
                    en: 'Smaller scope custom feature demonstrating skill & creativity. Requires README.md justification.',
                    fr: 'Fonctionnalité sur mesure de portée moindre démontrant créativité et maîtrise. Justification README.md requise.'
                },
                details: {
                    en: [
                        'Must demonstrate technical skill, creativity, and meaningful project value.',
                        'Requires a clear justification in README.md (for 1 point).'
                    ],
                    fr: [
                        'Doit démontrer maîtrise technique, créativité et valeur ajoutée concrète.',
                        'Requiert une justification claire dans le README.md (pour 1 point).'
                    ]
                }
            }
        ]
    }
];

export const MANDATORY_CHECKLIST = [
    {
        id: 'mand-stack',
        section: 'general',
        title: { en: 'Full-Stack Web Application (Frontend + Backend + DB)', fr: 'Application Web Full-Stack (Frontend + Backend + BDD)' },
        desc: { en: 'Complete web architecture with frontend, backend server, and database.', fr: 'Architecture web complète comprenant frontend, backend et base de données.' }
    },
    {
        id: 'mand-git',
        section: 'general',
        title: { en: 'Meaningful Git History from All Team Members', fr: 'Historique Git propre avec commits de toute l’équipe' },
        desc: { en: 'Clear commit messages and balanced work distribution visible in Git.', fr: 'Messages de commit clairs et répartition équitable visible dans le dépôt Git.' }
    },
    {
        id: 'mand-docker',
        section: 'general',
        title: { en: 'Single-Command Container Deployment (Docker / Podman)', fr: 'Déploiement conteneurisé en une commande (Docker / Podman)' },
        desc: { en: 'Entire stack launches cleanly with a single command.', fr: 'Toute la stack démarre proprement en une seule commande.' }
    },
    {
        id: 'mand-chrome',
        section: 'general',
        title: { en: 'Latest Chrome Compatibility & Zero Console Errors', fr: 'Compatibilité Chrome récent & zéro erreur console JS' },
        desc: { en: 'No JavaScript warnings or errors in Google Chrome DevTools console.', fr: 'Aucun avertissement ni erreur JavaScript dans la console Google Chrome.' }
    },
    {
        id: 'mand-legal',
        section: 'general',
        title: { en: 'Accessible Privacy Policy & Terms of Service Pages', fr: 'Pages Politique de Confidentialité & CGU accessibles' },
        desc: { en: 'Relevant, non-placeholder legal pages linked from the app (e.g., footer). Required to avoid rejection!', fr: 'Pages complètes (non génériques) accessibles depuis l’app (footer). Obligatoire sous peine de rejet !' }
    },
    {
        id: 'mand-multiuser',
        section: 'general',
        title: { en: 'Concurrent Multi-User Support', fr: 'Support multi-utilisateurs simultané' },
        desc: { en: 'Multiple simultaneous sessions without race conditions, conflicts, or data corruption.', fr: 'Plusieurs sessions actives simultanément sans race conditions, conflits ou corruption de données.' }
    },
    {
        id: 'mand-responsive',
        section: 'technical',
        title: { en: 'Responsive, Accessible Frontend + CSS Framework', fr: 'Frontend responsive, accessible + Framework CSS' },
        desc: { en: 'Clear UI across devices styled with Tailwind, Bootstrap, MUI, Styled Components, etc.', fr: 'Interface claire sur tous les écrans avec Tailwind, Bootstrap, MUI, Styled Components, etc.' }
    },
    {
        id: 'mand-env',
        section: 'technical',
        title: { en: 'Secrets in Git-Ignored .env + .env.example Provided', fr: 'Secrets dans .env ignoré par Git + .env.example fourni' },
        desc: { en: 'Zero hardcoded secrets in Git; clean .env.example template committed.', fr: 'Aucun secret en dur dans Git ; modèle .env.example proprement versionné.' }
    },
    {
        id: 'mand-schema',
        section: 'technical',
        title: { en: 'Clear Database Schema & Well-Defined Relations', fr: 'Schéma de base de données clair et relations définies' },
        desc: { en: 'Normalized tables/collections with explicit relations documented in README.md.', fr: 'Tables/collections structurées avec relations explicites documentées dans le README.md.' }
    },
    {
        id: 'mand-auth',
        section: 'technical',
        title: { en: 'Secure Basic Auth (Hashed + Salted Passwords)', fr: 'Authentification basique sécurisée (mots de passe hashés + salés)' },
        desc: { en: 'Sign up & login via email/password with strong hashing & salting.', fr: 'Inscription et connexion email/mot de passe avec hachage et salage sécurisés.' }
    },
    {
        id: 'mand-validation',
        section: 'technical',
        title: { en: 'Frontend & Backend Input Validation', fr: 'Validation des entrées côté Frontend et Backend' },
        desc: { en: 'Every form and API payload validated on both client and server.', fr: 'Chaque formulaire et requête API validé côté client et côté serveur.' }
    },
    {
        id: 'mand-https',
        section: 'technical',
        title: { en: 'HTTPS for All External Backend Connections', fr: 'HTTPS pour toutes les connexions externes au backend' },
        desc: { en: 'TLS/HTTPS enforced for browser, script, and external API calls.', fr: 'TLS/HTTPS obligatoire pour navigateur, scripts et appels API externes.' }
    },
    {
        id: 'mand-readme',
        section: 'technical',
        title: { en: 'Complete English README.md (v21.2 Format)', fr: 'README.md complet en anglais (Format v21.2)' },
        desc: { en: 'Italicized 42 header line, roles, management, stack, DB schema, modules, contributions & AI usage.', fr: 'Ligne d’en-tête 42 en italique, rôles, gestion, stack, schéma BDD, modules, contributions et usage IA.' }
    }
];
