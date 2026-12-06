import { TEAM_ROLES, MANDATORY_TARGET, BONUS_MAX } from './modules.js';
import { evaluatePlan, getModuleDisplayTitle, getPoints, getStudentDisplayName } from './rules.js';

function formatRoleCodes(roles = []) {
    const order = ['po', 'pm', 'tl', 'dev'];
    const labels = { po: 'PO', pm: 'PM', tl: 'Tech Lead', dev: 'Dev' };
    return order.filter(r => roles.includes(r)).map(r => labels[r]).join(', ') || 'Dev';
}

// Bilingual Discord / Slack / Markdown Team Plan Summary
export function generateTeamSummary(state, lang = 'en') {
    const ev = evaluatePlan(state, lang);
    const isFr = lang === 'fr';
    const projectTitle = (state.projectName || '').trim() || 'ft_transcendence';

    const lines = [];
    lines.push(`# ${projectTitle} — ${isFr ? 'Plan Projet' : 'Project Plan'} (v21.2)`);
    lines.push('');

    // Score snapshot
    const statusText = ev.isMandatoryValidated
        ? (ev.bonusPoints > 0
            ? (isFr ? `✅ Validé + Bonus (+${ev.bonusPoints}/${BONUS_MAX})` : `✅ Validated + Bonus (+${ev.bonusPoints}/${BONUS_MAX})`)
            : (isFr ? '✅ Tronc obligatoire validé' : '✅ Mandatory Validated'))
        : (isFr ? `⚠️ Encore ${ev.remainingForMandatory} pt(s) requis` : `⚠️ ${ev.remainingForMandatory} more pt(s) needed`);

    lines.push(`**${isFr ? 'Score total' : 'Total Score'}:** ${ev.totalPoints} pts (${ev.majorCount} ${isFr ? 'Majeurs' : 'Major'} · ${ev.minorCount} ${isFr ? 'Mineurs' : 'Minor'})`);
    lines.push(`**${isFr ? 'Obligatoire' : 'Mandatory'}:** ${ev.mandatoryPoints}/${MANDATORY_TARGET} pts | **Bonus:** +${ev.bonusPoints}/${BONUS_MAX} pts${ev.bufferPoints > 0 ? ` | **${isFr ? 'Marge' : 'Buffer'}:** +${ev.bufferPoints} pts` : ''}`);
    lines.push(`**${isFr ? 'Statut' : 'Status'}:** ${statusText}`);
    lines.push('');

    // Team Roster
    lines.push(`## ${isFr ? 'Équipe & Rôles' : 'Team & Roles'}`);
    state.students.forEach((student, idx) => {
        const name = getStudentDisplayName(student, idx, lang);
        const st = ev.studentStats[student.id];
        const rolesStr = formatRoleCodes(student.roles);
        const effStr = Number.isInteger(st.effectivePoints) ? st.effectivePoints : st.effectivePoints.toFixed(1);
        lines.push(`- **${name}** (${rolesStr}) — ${st.moduleIds.length} ${isFr ? 'module(s)' : 'module(s)'} · ${effStr} ${isFr ? 'pts pondérés' : 'eff. pts'}`);
    });
    lines.push('');

    // Assignments grouped by Student (clearly indicating co-owners!)
    lines.push(`## ${isFr ? 'Répartition par Membre' : 'Assignments by Team Member'}`);
    state.students.forEach((student, idx) => {
        const name = getStudentDisplayName(student, idx, lang);
        const st = ev.studentStats[student.id];
        lines.push(`### ${name} (${formatRoleCodes(student.roles)})`);
        if (st.moduleIds.length === 0) {
            lines.push(`- *${isFr ? 'Aucun module assigné pour le moment' : 'No modules assigned yet'}*`);
        } else {
            st.moduleIds.forEach(modId => {
                const mod = ev.modIndex.get(modId);
                const title = getModuleDisplayTitle(mod, state, lang);
                const pts = getPoints(mod.type);
                const typeTag = isFr ? (mod.type === 'Major' ? 'Majeur' : 'Mineur') : mod.type;
                const owners = (state.selections[modId] || []).filter(sid => ev.studentStats[sid]);
                const coOwners = owners
                    .filter(sid => sid !== student.id)
                    .map(sid => ev.studentStats[sid].displayName);
                const sharedNote = coOwners.length > 0
                    ? ` *(🤝 ${isFr ? 'partagé avec' : 'shared with'} ${coOwners.join(', ')})*`
                    : '';
                lines.push(`- **[${typeTag} +${pts}]** ${title}${sharedNote}`);
            });
        }
        lines.push('');
    });

    // Unassigned selected modules (if any)
    const unassignedMods = ev.selectedIds.filter(id => {
        const owners = (state.selections[id] || []).filter(sid => ev.studentStats[sid]);
        return owners.length === 0;
    });
    if (unassignedMods.length > 0) {
        lines.push(`### ${isFr ? 'Modules sélectionnés (non assignés)' : 'Selected Modules (Unassigned)'}`);
        unassignedMods.forEach(modId => {
            const mod = ev.modIndex.get(modId);
            const title = getModuleDisplayTitle(mod, state, lang);
            const typeTag = isFr ? (mod.type === 'Major' ? 'Majeur' : 'Mineur') : mod.type;
            lines.push(`- **[${typeTag} +${getPoints(mod.type)}]** ${title}`);
        });
        lines.push('');
    }

    // Overview grouped by Category
    lines.push(`## ${isFr ? 'Vue par Catégorie (v21.2)' : 'Modules by Category (v21.2)'}`);
    ev.categories.forEach(cat => {
        const catMods = cat.modules.filter(m => ev.selectedSet.has(m.id));
        if (catMods.length === 0) return;
        const catPts = ev.categoryStats[cat.id].points;
        lines.push(`**${cat.code} ${cat.title[lang]}** (${catPts} pts)`);
        catMods.forEach(mod => {
            const title = getModuleDisplayTitle(mod, state, lang);
            const owners = (state.selections[mod.id] || [])
                .filter(sid => ev.studentStats[sid])
                .map(sid => ev.studentStats[sid].displayName);
            const ownerLabel = owners.length > 0 ? owners.join(' & ') : (isFr ? 'Non assigné' : 'Unassigned');
            const typeTag = isFr ? (mod.type === 'Major' ? 'Majeur' : 'Mineur') : mod.type;
            lines.push(`- [${typeTag} +${getPoints(mod.type)}] ${title} → ${ownerLabel}`);
        });
        lines.push('');
    });

    if (ev.alerts.length > 0) {
        lines.push(`## ${isFr ? 'Alertes de validation v21.2' : 'v21.2 Validation Notes'}`);
        ev.alerts.forEach(a => lines.push(`- ⚠️ ${a.message}`));
        lines.push('');
    }

    return lines.join('\n').trim() + '\n';
}

// Official Chapter VI Compliant English README.md Generator (mandated in English by v21.2!)
export function generateV21Readme(state) {
    const ev = evaluatePlan(state, 'en');
    const projectTitle = (state.projectName || '').trim() || 'ft_transcendence';
    const memberNames = state.students.map((s, idx) => getStudentDisplayName(s, idx, 'en'));

    const lines = [];
    // Required italicized very first line (Chapter VI, p. 27)
    lines.push(`*This project has been created as part of the 42 curriculum by ${memberNames.join(', ')}.*`);
    lines.push('');
    lines.push(`# ${projectTitle}`);
    lines.push('');

    // Description
    lines.push('## Description');
    lines.push('');
    lines.push(`**${projectTitle}** is a full-stack multi-user web application built for the 42 Common Core \`ft_transcendence\` (v21.2) project.`);
    lines.push('');
    lines.push('### Key Features');
    if (ev.selectedIds.length === 0) {
        lines.push('- *(Select modules in the planner to auto-populate your key features)*');
    } else {
        ev.selectedIds.forEach(id => {
            const mod = ev.modIndex.get(id);
            const title = getModuleDisplayTitle(mod, state, 'en');
            lines.push(`- **${title}** — ${mod.desc.en}`);
        });
    }
    lines.push('');

    // Instructions
    lines.push('## Instructions');
    lines.push('');
    lines.push('### Prerequisites');
    lines.push('- Docker & Docker Compose (or Podman)');
    lines.push('- Modern browser (latest stable Google Chrome)');
    lines.push('');
    lines.push('### Setup & Execution');
    lines.push('```bash');
    lines.push('# 1. Clone the repository');
    lines.push('git clone <repository-url>');
    lines.push(`cd ${projectTitle.toLowerCase().replace(/[^a-z0-9_-]+/g, '-')}`);
    lines.push('');
    lines.push('# 2. Configure environment variables');
    lines.push('cp .env.example .env');
    lines.push('# Edit .env with your local credentials and secrets');
    lines.push('');
    lines.push('# 3. Launch the entire stack with a single command');
    lines.push('docker compose up --build');
    lines.push('```');
    lines.push('');

    // Team Information
    lines.push('## Team Information');
    lines.push('');
    lines.push('| Member | Assigned Role(s) | Responsibilities |');
    lines.push('| --- | --- | --- |');
    state.students.forEach((student, idx) => {
        const name = getStudentDisplayName(student, idx, 'en');
        const rolesReadable = (student.roles || ['dev'])
            .map(rid => TEAM_ROLES.find(r => r.id === rid)?.label.en)
            .filter(Boolean)
            .join(', ') || 'Developer';
        const resp = (student.roles || ['dev'])
            .map(rid => TEAM_ROLES.find(r => r.id === rid)?.desc.en)
            .filter(Boolean)
            .join(' ');
        lines.push(`| **${name}** | ${rolesReadable} | ${resp} |`);
    });
    lines.push('');

    // Project Management
    lines.push('## Project Management');
    lines.push('');
    lines.push('- **Organization & Cadence:** Weekly sprint planning and stand-ups to track module progress and unblock dependencies.');
    lines.push('- **Task Tracking:** GitHub Issues & Projects / Kanban board.');
    lines.push('- **Communication:** Discord / Slack for daily sync and peer code reviews.');
    lines.push('');

    // Technical Stack
    lines.push('## Technical Stack');
    lines.push('');
    lines.push('- **Frontend:** *(e.g. React / TypeScript / Tailwind CSS)*');
    lines.push('- **Backend:** *(e.g. NestJS / Fastify / Django)*');
    lines.push('- **Database:** *(e.g. PostgreSQL + Prisma ORM)*');
    lines.push('- **Infrastructure:** Docker, HTTPS/TLS reverse proxy');
    lines.push('- **Justification:** *(Explain why each technology was selected for your architecture.)*');
    lines.push('');

    // Database Schema
    lines.push('## Database Schema');
    lines.push('');
    lines.push('*(Include an ER diagram or table overview listing tables/collections, key fields, data types, and relationships.)*');
    lines.push('');

    // Features List
    lines.push('## Features List');
    lines.push('');
    lines.push('| Feature | Owner(s) | Description |');
    lines.push('| --- | --- | --- |');
    lines.push(`| Mandatory Core (Auth, Multi-user, HTTPS, Legal pages) | ${memberNames.join(', ')} | Secure authentication, responsive UI, concurrent multi-user support, Privacy Policy & ToS. |`);
    ev.selectedIds.forEach(id => {
        const mod = ev.modIndex.get(id);
        const title = getModuleDisplayTitle(mod, state, 'en');
        const owners = (state.selections[id] || [])
            .filter(sid => ev.studentStats[sid])
            .map(sid => ev.studentStats[sid].displayName);
        lines.push(`| ${title} | ${owners.length ? owners.join(', ') : 'TBD'} | ${mod.desc.en} |`);
    });
    lines.push('');

    // Modules
    lines.push('## Modules');
    lines.push('');
    lines.push(`**Points Summary (v21.2):** **${ev.totalPoints} total points** — Mandatory: **${ev.mandatoryPoints}/${MANDATORY_TARGET}** | Bonus: **+${ev.bonusPoints}/${BONUS_MAX}**${ev.bufferPoints > 0 ? ` | Safety Buffer: +${ev.bufferPoints}` : ''} (${ev.majorCount} Major × 2 pts + ${ev.minorCount} Minor × 1 pt).`);
    lines.push('');
    lines.push('| Category | Module | Type | Points | Owner(s) |');
    lines.push('| --- | --- | --- | :---: | --- |');
    ev.selectedIds.forEach(id => {
        const mod = ev.modIndex.get(id);
        const title = getModuleDisplayTitle(mod, state, 'en');
        const owners = (state.selections[id] || [])
            .filter(sid => ev.studentStats[sid])
            .map(sid => ev.studentStats[sid].displayName);
        lines.push(`| ${mod.categoryCode} ${mod.category.title.en} | ${title} | ${mod.type} | +${getPoints(mod.type)} | ${owners.length ? owners.join(', ') : 'TBD'} |`);
    });
    lines.push('');

    // Custom modules justifications (if any selected)
    const selectedCustomIds = ev.selectedIds.filter(id => ev.modIndex.get(id)?.isCustom);
    if (selectedCustomIds.length > 0) {
        lines.push('### Custom Module Justifications');
        lines.push('');
        selectedCustomIds.forEach(id => {
            const mod = ev.modIndex.get(id);
            const title = getModuleDisplayTitle(mod, state, 'en');
            const just = state.customMeta?.[id]?.justification?.trim() || '*(Explain why chosen, technical challenges solved, value added, and why it merits these points.)*';
            lines.push(`#### ${title} (${mod.type} · +${getPoints(mod.type)} pts)`);
            lines.push(just);
            lines.push('');
        });
    }

    // Individual Contributions
    lines.push('## Individual Contributions');
    lines.push('');
    state.students.forEach((student, idx) => {
        const name = getStudentDisplayName(student, idx, 'en');
        const st = ev.studentStats[student.id];
        lines.push(`### ${name}`);
        lines.push(`- **Role(s):** ${formatRoleCodes(student.roles)}`);
        if (st.moduleIds.length > 0) {
            lines.push('- **Modules & Features:**');
            st.moduleIds.forEach(modId => {
                const mod = ev.modIndex.get(modId);
                const title = getModuleDisplayTitle(mod, state, 'en');
                const coOwners = (state.selections[modId] || [])
                    .filter(sid => sid !== student.id && ev.studentStats[sid])
                    .map(sid => ev.studentStats[sid].displayName);
                const collab = coOwners.length ? ` *(collaborated with ${coOwners.join(', ')})*` : '';
                lines.push(`  - [${mod.type}] ${title}${collab}`);
            });
        } else {
            lines.push('- **Modules & Features:** *(List key components implemented)*');
        }
        lines.push('- **Challenges & Solutions:** *(Describe key engineering challenges faced and how they were resolved.)*');
        lines.push('');
    });

    // Resources & AI Usage
    lines.push('## Resources');
    lines.push('');
    lines.push('### References');
    lines.push('- 42 `ft_transcendence` Subject v21.2');
    lines.push('- *(Add official documentation, RFCs, tutorials, and articles used)*');
    lines.push('');
    lines.push('### AI Usage');
    lines.push('- *(Transparently document which AI tools were used, for which tasks, and how every generated piece was reviewed, tested, and understood by the team.)*');
    lines.push('');

    return lines.join('\n');
}
