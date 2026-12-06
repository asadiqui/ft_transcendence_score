import {
    SUBJECT_VERSION,
    MANDATORY_TARGET,
    BONUS_MAX,
    TEAM_ROLES,
    STUDENT_COLORS,
    MANDATORY_CHECKLIST
} from './modules.js';
import { PROJECT_TEMPLATES } from './templates.js';
import { t } from './i18n.js';
import { icon } from './icons.js';
import {
    evaluatePlan,
    getPoints,
    getModuleDisplayTitle,
    getStudentDisplayName,
    getInitials
} from './rules.js';
import {
    loadStateFromStorage,
    saveStateToStorage,
    createDefaultStudents,
    normalizeStudents,
    MIN_TEAM_SIZE,
    MAX_TEAM_SIZE,
    encodeSharePayload,
    exportPlanJson,
    parseImportedJson
} from './state.js';
import { generateTeamSummary, generateV21Readme } from './exporter.js';
import { renderScoreGauge, renderWorkloadChart, renderCategoryChart, getColorObj } from './charts.js';
import { launchConfetti } from './confetti.js';

const GITHUB_REPO_URL = 'https://github.com/asadiqui/ft_transcendence_score';
const CREATORS = [
    { name: 'Abdellah Sadiqui', linkedin: 'https://www.linkedin.com/in/asadiqui/' },
    { name: 'Ayman Abourizq', linkedin: 'https://www.linkedin.com/in/ayman-abourizq/' }
];

// --- SECURITY HELPER ---
function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// --- APP CONTROLLER STATE ---
const { state, loadedFromShare } = loadStateFromStorage();

let activeModal = null; // null | 'onboarding' | 'team' | 'export'
let exportTab = 'summary'; // 'summary' | 'readme' | 'share'
let teamDraft = [];
let prevTotalPoints = evaluatePlan(state, state.lang).totalPoints;
let heroObserver = null;
let miniPillVisible = false;

if (!state.hasCompletedOnboarding) {
    activeModal = 'onboarding';
    teamDraft = structuredClone(state.students);
}

// --- THEME & DOCUMENT SYNC ---
function applyThemeAndLang() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('lang', state.lang);
}

// --- TOAST SYSTEM ---
function showToast(message, type = 'success') {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
        stack = document.createElement('div');
        stack.className = 'toast-stack';
        document.body.appendChild(stack);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `${icon(type === 'error' ? 'alertOctagon' : 'checkCircle')}<span>${escapeHtml(message)}</span>`;
    stack.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
        setTimeout(() => toast.remove(), 220);
    }, 3200);
}

// --- MILESTONE CELEBRATION CHECK ---
function checkMilestones(newTotal) {
    if (prevTotalPoints < MANDATORY_TARGET && newTotal >= MANDATORY_TARGET) {
        launchConfetti('mandatory');
        showToast(t(state.lang, 'toasts.mandatoryReached'), 'success');
    } else if (prevTotalPoints < MANDATORY_TARGET + BONUS_MAX && newTotal >= MANDATORY_TARGET + BONUS_MAX) {
        launchConfetti('bonus');
        showToast(t(state.lang, 'toasts.bonusMaxed'), 'success');
    }
    prevTotalPoints = newTotal;
}

// --- MULTI-STUDENT VISUAL ACCENT HELPER ---
function buildAccentBarBackground(ownerIds) {
    if (!ownerIds || ownerIds.length === 0) return 'transparent';
    const colors = ownerIds.map(sid => {
        const st = state.students.find(s => s.id === sid);
        return getColorObj(st?.colorId).hex;
    });
    if (colors.length === 1) return colors[0];
    const step = 100 / colors.length;
    const stops = colors.map((hex, i) => {
        const start = (i * step).toFixed(2);
        const end = ((i + 1) * step).toFixed(2);
        return `${hex} ${start}% ${end}%`;
    });
    return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

// --- MUTATIONS ---
function commitAndRender(checkScoreMilestone = false) {
    applyThemeAndLang();
    saveStateToStorage(state);
    const ev = evaluatePlan(state, state.lang);
    if (checkScoreMilestone) {
        checkMilestones(ev.totalPoints);
    } else {
        prevTotalPoints = ev.totalPoints;
    }
    renderApp(ev);
}

function maybeExpandCustomModule(moduleId) {
    const mod = evaluatePlan(state, state.lang).modIndex.get(moduleId);
    if (mod?.isCustom && !state.ui.expandedModules.includes(moduleId)) {
        state.ui.expandedModules.push(moduleId);
    }
}

function toggleModuleSelected(moduleId) {
    if (moduleId in state.selections) {
        delete state.selections[moduleId];
    } else {
        state.selections[moduleId] = [];
        maybeExpandCustomModule(moduleId);
    }
    commitAndRender(true);
}

function toggleStudentOnModule(moduleId, studentId) {
    const current = state.selections[moduleId];
    if (!Array.isArray(current)) {
        // Select module & assign this student
        state.selections[moduleId] = [studentId];
        maybeExpandCustomModule(moduleId);
    } else if (current.includes(studentId)) {
        const next = current.filter(id => id !== studentId);
        if (next.length === 0) {
            delete state.selections[moduleId];
        } else {
            state.selections[moduleId] = next;
        }
    } else {
        // Multi-student co-assignment!
        state.selections[moduleId] = [...current, studentId];
    }
    commitAndRender(true);
}

function applyAlertAction(actionType, moduleId) {
    if (actionType === 'add') {
        if (!(moduleId in state.selections)) {
            state.selections[moduleId] = [];
        }
        commitAndRender(true);
    } else if (actionType === 'remove') {
        delete state.selections[moduleId];
        commitAndRender(false);
    }
}

function applyTemplate(templateId) {
    const tpl = PROJECT_TEMPLATES.find(item => item.id === templateId);
    if (!tpl) return;
    const hasExisting = Object.keys(state.selections).length > 0;
    if (hasExisting) {
        const ok = window.confirm(t(state.lang, 'templates.replaceConfirm', { name: tpl.title[state.lang] }));
        if (!ok) return;
    }
    state.selections = {};
    tpl.moduleIds.forEach(id => {
        state.selections[id] = [];
    });
    state.ui.activeTab = 'modules';
    commitAndRender(true);
    showToast(t(state.lang, 'templates.appliedToast', { name: tpl.title[state.lang] }), 'success');
}

function openTeamModal(mode = 'team') {
    teamDraft = structuredClone(state.students);
    activeModal = mode;
    renderModalOnly();
}

function saveTeamDraft() {
    const normalized = normalizeStudents(teamDraft);
    const validIds = new Set(normalized.map(s => s.id));
    state.students = normalized.map(s => ({
        ...s,
        name: (s.name || '').trim()
    }));
    // Clean up deleted student IDs from selections & mandatory checks
    Object.keys(state.selections).forEach(modId => {
        state.selections[modId] = (state.selections[modId] || []).filter(sid => validIds.has(sid));
    });
    Object.keys(state.mandatoryChecks).forEach(cid => {
        if (Array.isArray(state.mandatoryChecks[cid]?.owners)) {
            state.mandatoryChecks[cid].owners = state.mandatoryChecks[cid].owners.filter(sid => validIds.has(sid));
        }
    });
    if (state.ui.filterStudentId && !validIds.has(state.ui.filterStudentId)) {
        state.ui.filterStudentId = null;
    }
    const wasOnboarding = !state.hasCompletedOnboarding;
    state.hasCompletedOnboarding = true;
    activeModal = null;
    commitAndRender(false);
    if (!wasOnboarding) {
        showToast(t(state.lang, 'toasts.teamSaved'), 'success');
    }
}

function skipOnboarding() {
    state.hasCompletedOnboarding = true;
    activeModal = null;
    commitAndRender(false);
}

// --- FILTERING LOGIC ---
function getFilteredCategories(ev) {
    const q = (state.ui.search || '').trim().toLowerCase();
    const fType = state.ui.filterType;
    const fStudent = state.ui.filterStudentId;

    return ev.categories.map(cat => {
        const filteredMods = cat.modules.filter(mod => {
            const isSelected = ev.selectedSet.has(mod.id);
            const owners = (state.selections[mod.id] || []).filter(sid => ev.studentStats[sid]);

            if (fStudent && !owners.includes(fStudent)) return false;

            if (fType === 'selected' && !isSelected) return false;
            if (fType === 'unselected' && isSelected) return false;
            if (fType === 'major' && mod.type !== 'Major') return false;
            if (fType === 'minor' && mod.type !== 'Minor') return false;
            if (fType === 'shared' && owners.length < 2) return false;
            if (fType === 'unassigned' && (!isSelected || owners.length > 0)) return false;
            if (fType === 'warnings' && !(ev.alertsByModule[mod.id]?.length > 0)) return false;

            if (q) {
                const haystack = [
                    getModuleDisplayTitle(mod, state, state.lang),
                    mod.title.en,
                    mod.title.fr,
                    mod.desc[state.lang],
                    ...(mod.details[state.lang] || []),
                    cat.title[state.lang]
                ].join(' ').toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });

        return { ...cat, filteredMods };
    }).filter(cat => cat.filteredMods.length > 0);
}

// --- RENDER HELPERS ---
function renderTopbar(ev) {
    const lang = state.lang;
    const tabs = [
        { id: 'modules', icon: 'layers', label: t(lang, 'nav.modules'), badge: `${ev.selectedCount}` },
        { id: 'analytics', icon: 'barChart', label: t(lang, 'nav.analytics') },
        { id: 'mandatory', icon: 'clipboardCheck', label: t(lang, 'nav.mandatory'), badge: `${ev.mandatoryDoneCount}/${ev.mandatoryTotalCount}` },
        { id: 'templates', icon: 'sparkles', label: t(lang, 'nav.templates') }
    ];

    const renderTabsHtml = () => `
        <nav class="nav-tabs" aria-label="Main views">
            ${tabs.map(tab => `
                <button class="nav-tab ${state.ui.activeTab === tab.id ? 'active' : ''}" data-action="switch-tab" data-tab="${tab.id}">
                    ${icon(tab.icon)}
                    <span>${escapeHtml(tab.label)}</span>
                    ${tab.badge ? `<span class="nav-tab-badge">${tab.badge}</span>` : ''}
                </button>
            `).join('')}
        </nav>
    `;

    const miniAvatars = state.students.slice(0, 5).map((s, idx) => {
        const col = getColorObj(s.colorId);
        const name = getStudentDisplayName(s, idx, lang);
        return `<span class="avatar-mini" style="background:${col.hex};" title="${escapeHtml(name)}">${escapeHtml(getInitials(name))}</span>`;
    }).join('');

    const miniScoreText = ev.bonusPoints > 0
        ? `${ev.mandatoryPoints}/${MANDATORY_TARGET} +${ev.bonusPoints}`
        : `${ev.totalPoints}/${MANDATORY_TARGET}`;

    return `
        <header class="topbar">
            <div class="page-shell">
                <div class="topbar-inner">
                    <div class="brand-group">
                        ${icon('logo')}
                        <div class="brand-text">
                            <div class="brand-title-row">
                                <span class="brand-name">${t(lang, 'appTitle')}</span>
                                <span class="version-pill">v${SUBJECT_VERSION}</span>
                            </div>
                            <span class="brand-sub">${t(lang, 'appSubtitle')}</span>
                        </div>
                    </div>

                    ${renderTabsHtml()}

                    <div class="topbar-actions">
                        <span id="mini-score-pill" class="mini-score-pill ${miniPillVisible ? 'visible' : ''} ${ev.isMandatoryValidated ? 'validated' : ''}">
                            ${ev.isMandatoryValidated ? icon('checkCircle') : ''}
                            <span class="mini-score-text">${miniScoreText} ${t(lang, 'score.pointsUnit')}</span>
                        </span>

                        <button class="avatar-stack-btn" data-action="open-team" title="${t(lang, 'team.editTeam')}">
                            <span class="avatar-stack">${miniAvatars}</span>
                            <span class="avatar-stack-label">${t(lang, 'actions.team')}</span>
                        </button>

                        <a class="btn btn-secondary github-star-btn"
                            href="${GITHUB_REPO_URL}"
                            target="_blank"
                            rel="noopener noreferrer"
                            title="${escapeHtml(t(lang, 'actions.starRepoTitle'))}"
                            aria-label="${escapeHtml(t(lang, 'actions.starRepoTitle'))}">
                            ${icon('github', 'gh-icon')}
                            ${icon('star', 'star-icon')}
                            <span class="github-star-label">${t(lang, 'actions.starRepo')}</span>
                        </a>

                        <div class="lang-switch" role="group" aria-label="Language">
                            <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">EN</button>
                            <button class="lang-btn ${lang === 'fr' ? 'active' : ''}" data-action="set-lang" data-lang="fr">FR</button>
                        </div>

                        <button class="btn btn-secondary btn-icon" data-action="toggle-theme" aria-label="Toggle theme">
                            ${icon(state.theme === 'dark' ? 'sun' : 'moon')}
                        </button>

                        <button class="btn btn-primary" data-action="open-export">
                            ${icon('share')}
                            <span class="export-btn-label">${t(lang, 'actions.exportShare')}</span>
                        </button>
                    </div>
                </div>
            </div>
            <div class="mobile-nav-bar">
                <div class="page-shell">${renderTabsHtml()}</div>
            </div>
        </header>
    `;
}

function renderScoreBento(ev) {
    const lang = state.lang;
    const mandPct = Math.min(100, (ev.mandatoryPoints / MANDATORY_TARGET) * 100);
    const bonusPct = Math.min(100, (ev.bonusPoints / BONUS_MAX) * 100);

    let statusClass = 'pending';
    let statusIcon = 'alertTriangle';
    let statusLabel = t(lang, 'score.statusNeeded', { n: ev.remainingForMandatory });
    if (ev.bonusPoints > 0) {
        statusClass = 'bonus';
        statusIcon = 'trophy';
        statusLabel = t(lang, 'score.statusBonus');
    } else if (ev.isMandatoryValidated) {
        statusClass = 'validated';
        statusIcon = 'checkCircle';
        statusLabel = t(lang, 'score.statusValidated');
    }

    const bonusStatusText = !ev.isMandatoryValidated
        ? t(lang, 'score.bonusLocked')
        : (ev.bonusPoints >= BONUS_MAX ? t(lang, 'score.bonusMaxed') : t(lang, 'score.bonusUnlocked'));

    const isRuleError = ev.hardAlertCount > 0;
    const isRuleValid = ev.allRulesSatisfied;
    const healthBorder = isRuleError
        ? 'var(--danger-border)'
        : (isRuleValid ? 'var(--success-border)' : 'var(--warning-border)');
    const healthColor = isRuleError
        ? 'var(--danger-text)'
        : (isRuleValid ? 'var(--success-text)' : 'var(--warning-text)');
    const healthIcon = isRuleError
        ? 'alertOctagon'
        : (isRuleValid ? 'checkCircle' : 'alertTriangle');
    const healthHeadline = isRuleError
        ? t(lang, 'score.healthIssues', { n: ev.hardAlertCount })
        : (isRuleValid
            ? t(lang, 'score.healthClear')
            : t(lang, 'score.healthPending', { passed: ev.passedRulesCount, total: ev.totalRulesCount }));

    let healthFooterNote = '';
    if (isRuleError) {
        healthFooterNote = t(lang, 'score.healthFixHint');
    } else if (isRuleValid) {
        healthFooterNote = t(lang, 'score.healthReadyNote', { passed: ev.passedRulesCount, total: ev.totalRulesCount });
    } else if (ev.missingRoles.length > 0) {
        healthFooterNote = t(lang, 'team.roleCoverageMissing', { roles: ev.missingRoles.map(r => r.code).join(', ') });
    } else if (!ev.isMandatoryValidated) {
        healthFooterNote = t(lang, 'score.healthNeedPts', { n: ev.remainingForMandatory });
    } else if (ev.unassignedCount > 0) {
        healthFooterNote = t(lang, 'score.healthUnassigned', { n: ev.unassignedCount });
    } else if (ev.activeStudentsCount < state.students.length) {
        healthFooterNote = t(lang, 'score.healthInactive', { n: state.students.length - ev.activeStudentsCount });
    } else {
        healthFooterNote = t(lang, 'score.healthChecklist', { done: ev.mandatoryDoneCount, total: ev.mandatoryTotalCount });
    }

    return `
        <section id="score-bento-hero" class="score-bento animate-in">
            <!-- Card 1: Dual Arc Gauge -->
            <div class="bento-card bento-gauge-card">
                ${renderScoreGauge(ev)}
                <div class="gauge-meta">
                    <span class="status-chip ${statusClass}">
                        ${icon(statusIcon)}
                        <span>${escapeHtml(statusLabel)}</span>
                    </span>
                    <div class="gauge-sub">
                        <strong class="mono">${ev.majorCount}</strong> ${t(lang, 'score.majorLabel')} (+2) ·
                        <strong class="mono">${ev.minorCount}</strong> ${t(lang, 'score.minorLabel')} (+1)
                    </div>
                    <div class="gauge-sub" style="font-size:0.73rem;color:var(--text-muted);">
                        ${ev.selectedCount} ${t(lang, 'score.modulesSelected')}${ev.sharedModuleCount > 0 ? ` · ${ev.sharedModuleCount} ${t(lang, 'team.sharedBadge')}` : ''}
                    </div>
                </div>
            </div>

            <!-- Card 2: Mandatory Track -->
            <div class="bento-card">
                <div class="bento-label">
                    <span>${t(lang, 'score.mandatoryTitle')}</span>
                    <span class="mono">${t(lang, 'score.mandatoryTarget')}</span>
                </div>
                <div class="bento-value-row">
                    <span class="bento-big" style="color:${ev.isMandatoryValidated ? 'var(--success-text)' : 'var(--text-primary)'};">
                        ${ev.mandatoryPoints} <span style="font-size:0.95rem;color:var(--text-muted);">/ ${MANDATORY_TARGET}</span>
                    </span>
                    <span class="bento-hint mono">${Math.round(mandPct)}%</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill mandatory ${ev.isMandatoryValidated ? 'complete' : ''}" style="width:${mandPct.toFixed(1)}%;"></div>
                </div>
                <div class="bento-footer-note">
                    <span>${t(lang, 'subjectTag')}</span>
                    <span>${ev.isMandatoryValidated ? '✓ 100%' : `−${ev.remainingForMandatory} ${t(lang, 'score.pointsUnit')}`}</span>
                </div>
            </div>

            <!-- Card 3: Bonus Track + Safety Buffer -->
            <div class="bento-card">
                <div class="bento-label">
                    <span>${t(lang, 'score.bonusTitle')}</span>
                    <span class="mono">${t(lang, 'score.bonusCap')}</span>
                </div>
                <div class="bento-value-row">
                    <span class="bento-big" style="color:${ev.bonusPoints > 0 ? 'var(--warning-text)' : 'var(--text-muted)'};">
                        +${ev.bonusPoints} <span style="font-size:0.95rem;color:var(--text-muted);">/ ${BONUS_MAX}</span>
                    </span>
                    ${ev.bufferPoints > 0
                        ? `<span class="buffer-pill" title="${escapeHtml(t(lang, 'score.bufferHint'))}">+${ev.bufferPoints} ${t(lang, 'score.bufferLabel')}</span>`
                        : `<span class="bento-hint">${escapeHtml(bonusStatusText)}</span>`}
                </div>
                <div class="progress-track">
                    <div class="progress-fill bonus" style="width:${bonusPct.toFixed(1)}%;"></div>
                </div>
                <div class="bento-footer-note">
                    <span>${ev.bufferPoints > 0 ? escapeHtml(t(lang, 'score.bufferHint')) : escapeHtml(bonusStatusText)}</span>
                </div>
            </div>

            <!-- Card 4: Live v21.2 Rule Validator -->
            <div class="bento-card" style="border-color:${healthBorder};">
                <button class="health-btn" data-action="focus-alerts">
                    <div>
                        <div class="bento-label">
                            <span>${t(lang, 'score.healthTitle')}</span>
                            <span style="color:${healthColor};">
                                ${icon(healthIcon)}
                            </span>
                        </div>
                        <div class="bento-value-row" style="margin-bottom:0.3rem;">
                            <span class="bento-big" style="font-size:1.18rem;color:${healthColor};">
                                ${escapeHtml(healthHeadline)}
                            </span>
                        </div>
                    </div>
                    <div class="bento-footer-note" style="margin-top:0.4rem;">
                        <span>${escapeHtml(healthFooterNote)}</span>
                    </div>
                </button>
            </div>
        </section>
    `;
}

function renderTeamStrip(ev) {
    const lang = state.lang;
    const maxEff = Math.max(2, ev.maxEff);
    const isDark = state.theme === 'dark';

    const rolePill = ev.missingRoles.length === 0
        ? `<span class="role-coverage-pill ok">${icon('checkCircle')} ${t(lang, 'team.roleCoverageOk')}</span>`
        : `<span class="role-coverage-pill warn">${icon('alertTriangle')} ${t(lang, 'team.roleCoverageMissing', { roles: ev.missingRoles.map(r => r.code).join(', ') })}</span>`;

    const cardsHtml = state.students.map((student, idx) => {
        const st = ev.studentStats[student.id];
        const col = getColorObj(student.colorId);
        const soft = isDark ? col.softDark : col.softLight;
        const isFiltering = state.ui.filterStudentId === student.id;
        const pct = Math.min(100, (st.effectivePoints / maxEff) * 100);
        const effStr = Number.isInteger(st.effectivePoints) ? st.effectivePoints : st.effectivePoints.toFixed(1);

        const roleChips = (student.roles || ['dev'])
            .filter(r => r !== 'dev' || (student.roles || []).length === 1)
            .map(rid => {
                const roleObj = TEAM_ROLES.find(r => r.id === rid);
                if (!roleObj) return '';
                const isLead = roleObj.required;
                return `<span class="role-chip ${isLead ? 'lead' : ''}">${escapeHtml(roleObj.short[lang])}</span>`;
            }).join('');

        return `
            <button class="student-card ${isFiltering ? 'filtering' : ''}"
                style="--student-color:${col.hex};--student-soft:${soft};"
                data-action="filter-student"
                data-student-id="${escapeHtml(student.id)}">
                <div class="student-card-top">
                    <span class="student-avatar" style="background:${col.hex};">${escapeHtml(getInitials(st.displayName))}</span>
                    <div class="student-info">
                        <div class="student-name" title="${escapeHtml(st.displayName)}">${escapeHtml(st.displayName)}</div>
                        <div class="student-roles-row">${roleChips}</div>
                    </div>
                </div>
                <div class="student-metrics-row">
                    <span>${t(lang, 'team.modulesCount', { n: st.moduleIds.length })}${st.sharedCount > 0 ? ` · ${st.sharedCount} 🤝` : ''}</span>
                    <span class="student-pts-mono">${effStr} ${t(lang, 'score.pointsUnit')}</span>
                </div>
                <div class="student-bar-track">
                    <div class="student-bar-fill" style="width:${pct.toFixed(1)}%;background:${col.hex};"></div>
                </div>
            </button>
        `;
    }).join('');

    return `
        <section class="team-strip">
            <div class="team-strip-head">
                <div class="team-strip-title-group">
                    <span class="team-strip-title">${icon('users')} ${t(lang, 'team.title')}</span>
                    <span class="cat-stat-pill">${t(lang, 'team.memberCount', { n: state.students.length })}</span>
                    ${rolePill}
                </div>
                <div class="team-strip-actions" style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
                    ${state.ui.filterStudentId ? `
                        <button class="btn btn-secondary btn-sm" data-action="clear-student-filter">
                            ${icon('x')} ${t(lang, 'team.clearMemberFilter')}
                        </button>
                    ` : ''}
                    <button class="btn btn-secondary btn-sm" data-action="open-team">
                        ${icon('edit')} ${t(lang, 'team.editTeam')}
                    </button>
                </div>
            </div>
            <div class="team-cards-grid">${cardsHtml}</div>
        </section>
    `;
}

function renderAlertsBanner(ev) {
    if (ev.alerts.length === 0) return '';
    const lang = state.lang;
    const hasError = ev.alerts.some(a => a.severity === 'error');
    return `
        <section id="alerts-banner" class="alerts-banner ${hasError ? 'has-error' : ''}">
            <div class="alerts-banner-head">
                ${icon(hasError ? 'alertOctagon' : 'alertTriangle')}
                <span>${t(lang, 'warnings.bannerTitle')} (${ev.alerts.length})</span>
            </div>
            <div class="alerts-list">
                ${ev.alerts.map(alert => `
                    <div class="alert-row ${alert.severity}">
                        <div class="alert-row-left">
                            <span class="alert-dot"></span>
                            <span>${escapeHtml(alert.message)}</span>
                        </div>
                        ${alert.action ? `
                            <button class="btn btn-secondary btn-sm"
                                data-action="alert-fix"
                                data-fix-type="${alert.action.type}"
                                data-module-id="${escapeHtml(alert.action.moduleId)}">
                                ${escapeHtml(alert.action.label)}
                            </button>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function renderModuleCard(mod, ev) {
    const lang = state.lang;
    const isDark = state.theme === 'dark';
    const isSelected = ev.selectedSet.has(mod.id);
    const owners = (state.selections[mod.id] || []).filter(sid => ev.studentStats[sid]);
    const isExpanded = state.ui.expandedModules.includes(mod.id);
    const pts = getPoints(mod.type);
    const displayTitle = getModuleDisplayTitle(mod, state, lang);
    const modAlerts = ev.alertsByModule[mod.id] || [];
    const hasHardAlert = modAlerts.some(a => a.severity === 'error');
    const accentBg = buildAccentBarBackground(owners);

    let tintCss = '';
    if (isSelected && owners.length === 1) {
        const col = getColorObj(ev.studentStats[owners[0]].student.colorId);
        tintCss = `--card-tint:${isDark ? col.softDark : col.softLight};`;
    } else if (isSelected && owners.length > 1) {
        tintCss = `--card-tint:${isDark ? 'rgba(99, 102, 241, 0.14)' : 'rgba(99, 102, 241, 0.07)'};`;
    }

    // Dependency / Incompatibility pills
    const metaTags = [];
    if (mod.requires?.length) {
        const names = mod.requires.map(rid => ev.modIndex.get(rid)?.title[lang]).filter(Boolean).join(', ');
        metaTags.push(`<span class="mod-meta-tag req">${t(lang, 'moduleCard.requires')}: ${escapeHtml(names)}</span>`);
    }
    if (mod.incompatibleWith?.length) {
        const names = mod.incompatibleWith.map(cid => ev.modIndex.get(cid)?.title[lang]).filter(Boolean).join(', ');
        metaTags.push(`<span class="mod-meta-tag conflict">${t(lang, 'moduleCard.incompatible')}: ${escapeHtml(names)}</span>`);
    }
    if (owners.length >= 2) {
        metaTags.push(`<span class="mod-meta-tag collab">🤝 ${t(lang, 'moduleCard.coOwned', { n: owners.length })}</span>`);
    }
    if (modAlerts.length > 0) {
        metaTags.push(`<span class="mod-meta-tag alert-badge ${hasHardAlert ? 'error' : ''}">⚠ ${modAlerts.length}</span>`);
    }

    // Unassigned hint under selected module (assigned owners are illuminated by real name in the pill cluster)
    let assignedRowHtml = '';
    if (isSelected && owners.length === 0) {
        assignedRowHtml = `
            <div class="assigned-names-row">
                <span class="owner-unassigned-chip">${t(lang, 'team.unassigned')}</span>
            </div>
        `;
    }

    // Multi-Student Interactive Toggle Pills (showing real student names!)
    const studentButtonsHtml = state.students.map((student, idx) => {
        const col = getColorObj(student.colorId);
        const name = getStudentDisplayName(student, idx, lang);
        const trimmed = (student.name || '').trim();
        const pillLabel = trimmed ? trimmed.split(/\s+/)[0] : (lang === 'fr' ? `Étud. ${idx + 1}` : `Student ${idx + 1}`);
        const active = owners.includes(student.id);
        return `
            <button
                class="student-assign-btn ${active ? 'active' : ''}"
                style="--s-hex:${col.hex};"
                title="${escapeHtml(t(lang, 'moduleCard.assignTooltip', { name }))}"
                aria-label="${escapeHtml(t(lang, 'moduleCard.assignTooltip', { name }))}"
                aria-pressed="${active ? 'true' : 'false'}"
                data-action="toggle-student"
                data-module-id="${escapeHtml(mod.id)}"
                data-student-id="${escapeHtml(student.id)}">
                ${active ? icon('check', 's-check-icon') : `<span class="s-swatch" style="background:${col.hex};"></span>`}
                <span class="s-pill-name">${escapeHtml(pillLabel)}</span>
            </button>
        `;
    }).join('');

    // Expanded details & optional custom module inputs
    const customMeta = state.customMeta[mod.id] || { title: '', justification: '' };
    const expandedHtml = isExpanded ? `
        <div class="module-details-panel">
            <div class="details-heading">${t(lang, 'moduleCard.requirementsTitle')}</div>
            <ul class="details-list">
                ${(mod.details[lang] || mod.details.en).map(line => `<li>${escapeHtml(line)}</li>`).join('')}
            </ul>
            ${mod.isCustom ? `
                <div class="custom-mod-editor">
                    <div class="field-group">
                        <label class="field-label">${t(lang, 'moduleCard.customTitleLabel')}</label>
                        <input type="text" class="text-input"
                            data-custom-field="title"
                            data-module-id="${escapeHtml(mod.id)}"
                            value="${escapeHtml(customMeta.title || '')}"
                            placeholder="${escapeHtml(t(lang, 'moduleCard.customTitlePlaceholder'))}">
                    </div>
                    <div class="field-group">
                        <label class="field-label">${t(lang, 'moduleCard.customJustifyLabel')}</label>
                        <textarea class="text-area"
                            data-custom-field="justification"
                            data-module-id="${escapeHtml(mod.id)}"
                            placeholder="${escapeHtml(t(lang, 'moduleCard.customJustifyPlaceholder'))}">${escapeHtml(customMeta.justification || '')}</textarea>
                    </div>
                </div>
            ` : ''}
        </div>
    ` : '';

    return `
        <article class="module-card ${isSelected ? 'selected' : ''} ${isSelected && owners.length === 0 ? 'selected-unassigned' : ''}"
            style="${tintCss}"
            data-module-card="${escapeHtml(mod.id)}">
            <div class="module-accent-bar" ${owners.length > 0 ? `style="background:${accentBg};"` : ''}></div>

            <div class="module-main-row">
                <div class="module-left">
                    <button class="mod-check-btn ${isSelected ? 'checked' : ''}"
                        data-action="toggle-module"
                        data-module-id="${escapeHtml(mod.id)}"
                        aria-label="${escapeHtml(t(lang, 'moduleCard.selectModule'))}"
                        aria-pressed="${isSelected ? 'true' : 'false'}">
                        ${icon('check')}
                    </button>

                    <div class="module-body" data-action="toggle-expand-mod" data-module-id="${escapeHtml(mod.id)}">
                        <div class="module-badges-row">
                            <span class="mod-type-badge ${mod.type === 'Major' ? 'major' : 'minor'}">
                                ${mod.type === 'Major' ? t(lang, 'moduleCard.majorBadge') : t(lang, 'moduleCard.minorBadge')}
                            </span>
                            ${metaTags.join('')}
                        </div>
                        <div class="module-title-line">
                            <span class="module-title" data-mod-title-el="${escapeHtml(mod.id)}">${escapeHtml(displayTitle)}</span>
                        </div>
                        <p class="module-desc">${escapeHtml(mod.desc[lang])}</p>
                        ${assignedRowHtml}
                    </div>
                </div>

                <div class="module-right">
                    <div class="student-pills-cluster">${studentButtonsHtml}</div>
                    <button class="expand-mod-btn ${isExpanded ? 'open' : ''}"
                        data-action="toggle-expand-mod"
                        data-module-id="${escapeHtml(mod.id)}"
                        aria-label="Details"
                        aria-expanded="${isExpanded ? 'true' : 'false'}">
                        ${icon('chevronDown')}
                    </button>
                </div>
            </div>

            ${expandedHtml}
        </article>
    `;
}

function renderCategoriesStack(ev) {
    const lang = state.lang;
    const filteredCats = getFilteredCategories(ev);

    if (filteredCats.length === 0) {
        return `
            <div class="empty-state">
                ${icon('search')}
                <h3>${t(lang, 'filters.noResultsTitle')}</h3>
                <p>${t(lang, 'filters.noResultsDesc')}</p>
                <button class="btn btn-secondary btn-sm" data-action="clear-all-filters">
                    ${icon('rotateCcw')} ${t(lang, 'actions.clearFilters')}
                </button>
            </div>
        `;
    }

    return filteredCats.map(cat => {
        const stat = ev.categoryStats[cat.id];
        const isOpen = state.ui.expandedCategories.includes(cat.id) || Boolean(state.ui.search.trim()) || state.ui.filterType !== 'all' || Boolean(state.ui.filterStudentId);

        return `
            <section id="cat-${cat.id}" class="category-block">
                <button class="category-head ${isOpen ? 'open' : ''}" data-action="toggle-category" data-cat-id="${cat.id}" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <div class="category-head-left">
                        <span class="category-icon-box" style="background:${cat.accent}20;color:${cat.accent};">
                            ${icon(cat.icon)}
                        </span>
                        <div class="category-title-wrap">
                            <div class="category-title-line">
                                <span class="category-code">${cat.code}</span>
                                <span class="category-name">${escapeHtml(cat.title[lang])}</span>
                            </div>
                            <p class="category-sub">${escapeHtml(cat.subtitle[lang])}</p>
                        </div>
                    </div>
                    <div class="category-head-right">
                        <span class="cat-stat-pill ${stat.points > 0 ? 'has-pts' : ''}">
                            ${stat.selectedCount}/${stat.totalCount}${stat.points > 0 ? ` · +${stat.points}` : ''}
                        </span>
                        ${icon('chevronDown', `cat-chevron ${isOpen ? 'open' : ''}`)}
                    </div>
                </button>

                ${isOpen ? `
                    <div class="modules-list">
                        ${cat.filteredMods.map(mod => renderModuleCard(mod, ev)).join('')}
                    </div>
                ` : ''}
            </section>
        `;
    }).join('');
}

function renderModulesView(ev) {
    const lang = state.lang;
    const filterPills = [
        { id: 'all', label: t(lang, 'filters.all') },
        { id: 'selected', label: t(lang, 'filters.selected'), count: ev.selectedCount },
        { id: 'unselected', label: t(lang, 'filters.unselected') },
        { id: 'major', label: t(lang, 'filters.major') },
        { id: 'minor', label: t(lang, 'filters.minor') },
        { id: 'shared', label: t(lang, 'filters.shared'), count: ev.sharedModuleCount },
        { id: 'unassigned', label: t(lang, 'filters.unassigned'), count: ev.unassignedCount },
        ...(ev.alerts.length > 0 ? [{ id: 'warnings', label: t(lang, 'filters.warnings'), count: ev.alerts.length }] : [])
    ];

    const filteringStudent = state.ui.filterStudentId ? ev.studentStats[state.ui.filterStudentId] : null;

    return `
        ${renderScoreBento(ev)}
        ${renderTeamStrip(ev)}
        ${renderAlertsBanner(ev)}

        <!-- Mobile Horizontal Category Jump Pills -->
        <div class="category-mobile-nav">
            ${ev.categories.map(cat => {
                const stat = ev.categoryStats[cat.id];
                return `
                    <button class="cat-pill-mobile" data-action="jump-category" data-cat-id="${cat.id}">
                        <span style="color:${cat.accent};font-family:var(--font-mono);font-weight:700;">${cat.code}</span>
                        <span>${escapeHtml(cat.title[lang])}</span>
                        ${stat.points > 0 ? `<span class="cat-nav-pts active">+${stat.points}</span>` : ''}
                    </button>
                `;
            }).join('')}
        </div>

        <div class="workspace-grid">
            <!-- Left Sticky Category Sidebar -->
            <aside class="sidebar">
                <div class="sidebar-title">${t(lang, 'nav.modules')} (v${SUBJECT_VERSION})</div>
                <div class="cat-nav-list">
                    ${ev.categories.map(cat => {
                        const stat = ev.categoryStats[cat.id];
                        return `
                            <button class="cat-nav-item" data-action="jump-category" data-cat-id="${cat.id}">
                                <span class="cat-nav-left">
                                    <span class="cat-nav-icon" style="background:${cat.accent}20;color:${cat.accent};">${icon(cat.icon)}</span>
                                    <span class="cat-nav-name">${escapeHtml(cat.title[lang])}</span>
                                </span>
                                <span class="cat-nav-pts ${stat.points > 0 ? 'active' : ''}">
                                    ${stat.points > 0 ? `+${stat.points}` : stat.totalCount}
                                </span>
                            </button>
                        `;
                    }).join('')}
                </div>

                <div class="sidebar-divider"></div>
                <div class="sidebar-actions">
                    <button class="btn btn-ghost btn-sm" style="justify-content:flex-start;" data-action="expand-all-cats">
                        ${icon('chevronDown')} ${t(lang, 'actions.expandAll')}
                    </button>
                    <button class="btn btn-ghost btn-sm" style="justify-content:flex-start;" data-action="collapse-all-cats">
                        ${icon('chevronRight')} ${t(lang, 'actions.collapseAll')}
                    </button>
                    <button class="btn btn-danger-soft btn-sm" style="justify-content:flex-start;margin-top:0.25rem;" data-action="reset-plan">
                        ${icon('rotateCcw')} ${t(lang, 'actions.reset')}
                    </button>
                </div>
            </aside>

            <!-- Right Main Modules Feed -->
            <div>
                <div class="toolbar-card">
                    <div class="search-row">
                        <div class="search-input-wrap">
                            ${icon('search')}
                            <input id="module-search-input"
                                type="text"
                                class="search-input"
                                value="${escapeHtml(state.ui.search)}"
                                placeholder="${escapeHtml(t(lang, 'actions.searchPlaceholder'))}"
                                autocomplete="off">
                            ${state.ui.search
                                ? `<button class="search-clear-btn" data-action="clear-search" aria-label="Clear">${icon('x')}</button>`
                                : `<span class="search-kbd">${t(lang, 'actions.searchShortcut')}</span>`}
                        </div>
                        <button class="btn btn-secondary btn-sm" data-action="reset-plan" title="${t(lang, 'actions.reset')}">
                            ${icon('rotateCcw')} ${t(lang, 'actions.reset')}
                        </button>
                    </div>

                    <div class="filter-pills">
                        ${filterPills.map(fp => `
                            <button class="filter-pill ${state.ui.filterType === fp.id ? 'active' : ''}"
                                data-action="set-filter"
                                data-filter="${fp.id}">
                                <span>${escapeHtml(fp.label)}</span>
                                ${typeof fp.count === 'number' ? `<span class="count">${fp.count}</span>` : ''}
                            </button>
                        `).join('')}
                    </div>

                    <div class="multi-hint-bar">
                        <span class="multi-hint-left">
                            ${icon('info')}
                            <span>${filteringStudent
                                ? escapeHtml(t(lang, 'team.filteringBy', { name: filteringStudent.displayName }))
                                : escapeHtml(t(lang, 'team.multiAssignHint'))}</span>
                        </span>
                        ${filteringStudent ? `
                            <button class="btn btn-ghost btn-sm" style="padding:0.15rem 0.5rem;" data-action="clear-student-filter">
                                ${t(lang, 'team.clearMemberFilter')}
                            </button>
                        ` : ''}
                    </div>
                </div>

                <div id="categories-stack-mount" class="categories-stack">
                    ${renderCategoriesStack(ev)}
                </div>
            </div>
        </div>
    `;
}

function renderAnalyticsView(ev) {
    const lang = state.lang;
    const avgStr = ev.avgEff.toFixed(1);
    const balanceLabel = ev.selectedCount === 0
        ? t(lang, 'analytics.balanceEmpty')
        : (ev.workloadSpread <= 2.5 ? t(lang, 'analytics.balanceEven') : t(lang, 'analytics.balanceSkewed'));

    const checks = ev.readinessChecks;

    return `
        <div class="section-hero animate-in">
            <h2>${t(lang, 'analytics.title')}</h2>
            <p>${t(lang, 'analytics.subtitle')}</p>
        </div>

        <div class="analytics-kpi-grid animate-in">
            <div class="bento-card">
                <div class="bento-label"><span>${t(lang, 'score.totalSelected')}</span></div>
                <div class="bento-big">${ev.totalPoints} <span style="font-size:0.9rem;color:var(--text-muted);">${t(lang, 'score.pointsUnit')}</span></div>
                <div class="bento-footer-note"><span>${ev.mandatoryPoints}/${MANDATORY_TARGET} + ${ev.bonusPoints}/${BONUS_MAX} bonus</span></div>
            </div>
            <div class="bento-card">
                <div class="bento-label"><span>${t(lang, 'analytics.sharedModulesCount')}</span></div>
                <div class="bento-big">${ev.sharedModuleCount} <span style="font-size:0.9rem;color:var(--text-muted);">/ ${ev.selectedCount}</span></div>
                <div class="bento-footer-note"><span>${t(lang, 'filters.shared')}</span></div>
            </div>
            <div class="bento-card">
                <div class="bento-label"><span>${t(lang, 'analytics.avgPerStudent')}</span></div>
                <div class="bento-big">${avgStr} <span style="font-size:0.9rem;color:var(--text-muted);">${t(lang, 'score.pointsUnit')}</span></div>
                <div class="bento-footer-note"><span>${t(lang, 'team.memberCount', { n: state.students.length })}</span></div>
            </div>
            <div class="bento-card">
                <div class="bento-label"><span>${t(lang, 'analytics.balanceScore')}</span></div>
                <div class="bento-big" style="font-size:1.18rem;color:${ev.selectedCount > 0 && ev.workloadSpread <= 2.5 ? 'var(--success-text)' : 'var(--warning-text)'};">
                    ${escapeHtml(balanceLabel)}
                </div>
                <div class="bento-footer-note"><span>Δ ${ev.workloadSpread.toFixed(1)} ${t(lang, 'score.pointsUnit')}</span></div>
            </div>
        </div>

        <div class="analytics-charts-grid animate-in">
            <div class="chart-card">
                <h3>${t(lang, 'analytics.workloadTitle')}</h3>
                <p class="chart-sub">${t(lang, 'analytics.workloadSubtitle')}</p>
                ${renderWorkloadChart(ev, lang, escapeHtml)}
            </div>
            <div class="chart-card">
                <h3>${t(lang, 'analytics.categoryTitle')}</h3>
                <p class="chart-sub">${t(lang, 'analytics.categorySubtitle')}</p>
                ${renderCategoryChart(ev, lang, escapeHtml)}
            </div>
        </div>

        <div id="readiness-audit-card" class="chart-card animate-in">
            <h3>${t(lang, 'analytics.roleAuditTitle')}</h3>
            <p class="chart-sub">${t(lang, 'subjectTag')}</p>
            <div class="readiness-grid">
                ${checks.map(c => `
                    <div class="readiness-item ${c.pass ? 'pass' : 'fail'}">
                        ${icon(c.pass ? 'checkCircle' : 'alertTriangle')}
                        <span style="flex:1;">${escapeHtml(c.label)}</span>
                        <span class="mono" style="font-size:0.76rem;opacity:0.85;">${escapeHtml(c.detail)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderMandatoryView(ev) {
    const lang = state.lang;
    const generalItems = MANDATORY_CHECKLIST.filter(i => i.section === 'general');
    const techItems = MANDATORY_CHECKLIST.filter(i => i.section === 'technical');

    const renderList = (items) => items.map(item => {
        const entry = state.mandatoryChecks[item.id] || { done: false, owners: [] };
        const owners = (entry.owners || []).filter(sid => ev.studentStats[sid]);

        return `
            <div class="checklist-item ${entry.done ? 'done' : ''}">
                <div class="checklist-item-top">
                    <button class="mod-check-btn ${entry.done ? 'checked' : ''}"
                        data-action="toggle-mandatory"
                        data-item-id="${item.id}"
                        aria-pressed="${entry.done ? 'true' : 'false'}">
                        ${icon('check')}
                    </button>
                    <div style="flex:1;">
                        <div class="checklist-item-title">${escapeHtml(item.title[lang])}</div>
                        <div class="checklist-item-desc">${escapeHtml(item.desc[lang])}</div>
                    </div>
                </div>
                <div class="checklist-owners">
                    ${state.students.map((student, idx) => {
                        const col = getColorObj(student.colorId);
                        const name = getStudentDisplayName(student, idx, lang);
                        const active = owners.includes(student.id);
                        return `
                            <button class="student-assign-btn ${active ? 'active' : ''}"
                                style="--s-hex:${col.hex};height:25px;min-width:25px;font-size:0.66rem;"
                                title="${escapeHtml(name)}"
                                aria-pressed="${active ? 'true' : 'false'}"
                                data-action="toggle-mandatory-owner"
                                data-item-id="${item.id}"
                                data-student-id="${escapeHtml(student.id)}">
                                ${active ? icon('check', 's-check-icon') : `<span class="s-swatch" style="background:${col.hex};width:7px;height:7px;"></span>`}
                                <span>${escapeHtml(name)}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');

    const pct = Math.round((ev.mandatoryDoneCount / ev.mandatoryTotalCount) * 100);

    return `
        <div class="section-hero animate-in" style="display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
            <div>
                <h2>${t(lang, 'mandatory.title')}</h2>
                <p>${t(lang, 'mandatory.subtitle')}</p>
            </div>
            <div style="min-width:210px;">
                <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;margin-bottom:0.3rem;">
                    <span>${t(lang, 'mandatory.progress', { done: ev.mandatoryDoneCount, total: ev.mandatoryTotalCount })}</span>
                    <span class="mono">${pct}%</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill mandatory ${pct === 100 ? 'complete' : ''}" style="width:${pct}%;"></div>
                </div>
            </div>
        </div>

        <div class="mandatory-columns animate-in">
            <div class="checklist-card">
                <div class="checklist-head">
                    <h3>${t(lang, 'mandatory.generalTitle')}</h3>
                    <span class="cat-stat-pill">${generalItems.filter(i => state.mandatoryChecks[i.id]?.done).length}/${generalItems.length}</span>
                </div>
                ${renderList(generalItems)}
            </div>
            <div class="checklist-card">
                <div class="checklist-head">
                    <h3>${t(lang, 'mandatory.technicalTitle')}</h3>
                    <span class="cat-stat-pill">${techItems.filter(i => state.mandatoryChecks[i.id]?.done).length}/${techItems.length}</span>
                </div>
                ${renderList(techItems)}
            </div>
        </div>
    `;
}

function renderTemplatesView(ev) {
    const lang = state.lang;
    return `
        <div class="section-hero animate-in">
            <h2>${t(lang, 'templates.title')}</h2>
            <p>${t(lang, 'templates.subtitle')}</p>
        </div>

        <div class="templates-grid animate-in">
            ${PROJECT_TEMPLATES.map(tpl => {
                const pts = tpl.moduleIds.reduce((sum, id) => {
                    const mod = ev.modIndex.get(id);
                    return sum + (mod ? getPoints(mod.type) : 0);
                }, 0);
                return `
                    <article class="template-card">
                        <div>
                            <div class="template-top-meta">
                                <span class="template-badge" style="background:${tpl.accent}20;color:${tpl.accent};border:1px solid ${tpl.accent}44;">
                                    ${escapeHtml(tpl.badge[lang])}
                                </span>
                                <span class="mono" style="font-size:0.82rem;font-weight:800;">
                                    ${pts} ${t(lang, 'score.pointsUnit')}
                                </span>
                            </div>
                            <h3 class="template-title">${escapeHtml(tpl.title[lang])}</h3>
                            <p class="template-desc">${escapeHtml(tpl.desc[lang])}</p>
                            <div class="template-tags">
                                ${tpl.moduleIds.map(id => {
                                    const mod = ev.modIndex.get(id);
                                    if (!mod) return '';
                                    return `<span class="template-mod-tag">${escapeHtml(mod.title[lang])}</span>`;
                                }).join('')}
                            </div>
                        </div>
                        <button class="btn btn-primary" style="width:100%;" data-action="apply-template" data-template-id="${tpl.id}">
                            ${icon('sparkles')} ${t(lang, 'templates.applyTemplate')}
                        </button>
                    </article>
                `;
            }).join('')}
        </div>
    `;
}

// --- MODALS ---
function renderTeamModalHtml(isOnboarding) {
    const lang = state.lang;
    const covered = new Set();
    teamDraft.forEach(s => (s.roles || []).forEach(r => covered.add(r)));
    const missing = TEAM_ROLES.filter(r => r.required && !covered.has(r.id));

    return `
        <div class="modal-backdrop" data-modal-backdrop="true">
            <div class="modal-card" role="dialog" aria-modal="true">
                <div class="modal-header">
                    <div>
                        <div class="modal-eyebrow">${t(lang, 'onboarding.eyebrow')}</div>
                        <h2 class="modal-title">${isOnboarding ? t(lang, 'onboarding.title') : t(lang, 'team.editTeam')}</h2>
                        <p class="modal-subtitle">${isOnboarding ? t(lang, 'onboarding.subtitle') : t(lang, 'team.teamSizeHint')}</p>
                    </div>
                    <div style="display:flex;align-items:center;gap:0.4rem;">
                        <div class="lang-switch">
                            <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-action="set-lang-modal" data-lang="en">EN</button>
                            <button class="lang-btn ${lang === 'fr' ? 'active' : ''}" data-action="set-lang-modal" data-lang="fr">FR</button>
                        </div>
                        <button class="btn btn-secondary btn-icon" data-action="toggle-theme-modal" aria-label="Toggle theme">
                            ${icon(state.theme === 'dark' ? 'sun' : 'moon')}
                        </button>
                        ${!isOnboarding ? `
                            <button class="btn btn-ghost btn-icon" data-action="close-modal" aria-label="${t(lang, 'actions.close')}">
                                ${icon('x')}
                            </button>
                        ` : ''}
                    </div>
                </div>

                <div class="modal-body">
                    <div class="size-preset-row">
                        <div class="size-pills">
                            <button class="btn btn-sm ${teamDraft.length === 4 ? 'btn-primary' : 'btn-secondary'}" data-action="set-team-size" data-size="4">
                                ${t(lang, 'onboarding.size4')}
                            </button>
                            <button class="btn btn-sm ${teamDraft.length === 5 ? 'btn-primary' : 'btn-secondary'}" data-action="set-team-size" data-size="5">
                                ${t(lang, 'onboarding.size5')}
                            </button>
                        </div>
                        <span class="role-coverage-pill ${missing.length === 0 ? 'ok' : 'warn'}">
                            ${icon(missing.length === 0 ? 'checkCircle' : 'alertTriangle')}
                            ${missing.length === 0
                                ? t(lang, 'team.roleCoverageOk')
                                : t(lang, 'team.roleCoverageMissing', { roles: missing.map(r => r.code).join(', ') })}
                        </span>
                    </div>

                    <div class="team-editor-list">
                        ${teamDraft.map((member, idx) => {
                            const col = getColorObj(member.colorId);
                            const displayName = getStudentDisplayName(member, idx, lang);
                            const defaultPlaceholder = t(lang, 'team.defaultStudent', { n: idx + 1 });
                            return `
                                <div class="team-editor-row">
                                    <div class="team-editor-main">
                                        <span class="color-cycle-btn" data-draft-avatar="${member.id}" style="background:${col.hex};">
                                            ${escapeHtml(getInitials(displayName))}
                                        </span>
                                        <input type="text"
                                            class="text-input"
                                            data-draft-name="${member.id}"
                                            data-draft-idx="${idx}"
                                            value="${escapeHtml(member.name || '')}"
                                            placeholder="${escapeHtml(defaultPlaceholder)} — ${escapeHtml(t(lang, 'team.namePlaceholder'))}">
                                        ${teamDraft.length > MIN_TEAM_SIZE ? `
                                            <button class="btn btn-ghost btn-icon" data-action="draft-remove-member" data-member-id="${member.id}" title="Remove">
                                                ${icon('trash')}
                                            </button>
                                        ` : ''}
                                    </div>
                                    <div class="team-editor-roles">
                                        <div class="role-toggle-group">
                                            ${TEAM_ROLES.map(role => {
                                                const active = (member.roles || []).includes(role.id);
                                                return `
                                                    <button class="role-toggle-btn ${active ? 'active' : ''}"
                                                        title="${escapeHtml(role.desc[lang])}"
                                                        data-action="draft-toggle-role"
                                                        data-member-id="${member.id}"
                                                        data-role-id="${role.id}">
                                                        ${escapeHtml(role.short[lang])}
                                                    </button>
                                                `;
                                            }).join('')}
                                        </div>
                                        <div class="color-dots-mini">
                                            ${STUDENT_COLORS.map(c => `
                                                <button class="swatch-dot ${member.colorId === c.id ? 'active' : ''}"
                                                    style="background:${c.hex};"
                                                    title="${escapeHtml(c.name[lang])}"
                                                    data-action="draft-set-color"
                                                    data-member-id="${member.id}"
                                                    data-color-id="${c.id}"></button>
                                            `).join('')}
                                        </div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <div class="modal-footer">
                    ${isOnboarding ? `
                        <button class="btn btn-ghost btn-sm" data-action="skip-onboarding">
                            ${t(lang, 'onboarding.skipBtn')}
                        </button>
                        <button class="btn btn-primary" data-action="save-team">
                            ${icon('check')} ${t(lang, 'onboarding.startBtn')}
                        </button>
                    ` : `
                        <button class="btn btn-secondary" data-action="close-modal">
                            ${t(lang, 'actions.cancel')}
                        </button>
                        <button class="btn btn-primary" data-action="save-team">
                            ${icon('check')} ${t(lang, 'actions.save')}
                        </button>
                    `}
                </div>
            </div>
        </div>
    `;
}

function renderExportModalHtml() {
    const lang = state.lang;
    const summaryText = generateTeamSummary(state, lang);
    const readmeText = generateV21Readme(state);

    let tabBody = '';
    if (exportTab === 'summary') {
        tabBody = `
            <p style="font-size:0.82rem;color:var(--text-secondary);">${t(lang, 'exportModal.summaryNote')}</p>
            <textarea id="export-preview-area" class="code-preview" readonly>${escapeHtml(summaryText)}</textarea>
            <div style="display:flex;gap:0.6rem;justify-content:flex-end;flex-wrap:wrap;">
                <button class="btn btn-secondary" data-action="download-summary">
                    ${icon('download')} ${t(lang, 'exportModal.downloadMd')}
                </button>
                <button class="btn btn-primary" data-action="copy-summary">
                    ${icon('copy')} ${t(lang, 'exportModal.copySummary')}
                </button>
            </div>
        `;
    } else if (exportTab === 'readme') {
        tabBody = `
            <p style="font-size:0.82rem;color:var(--text-secondary);">${t(lang, 'exportModal.readmeNote')}</p>
            <textarea id="export-preview-area" class="code-preview" readonly>${escapeHtml(readmeText)}</textarea>
            <div style="display:flex;gap:0.6rem;justify-content:flex-end;flex-wrap:wrap;">
                <button class="btn btn-secondary" data-action="download-readme">
                    ${icon('download')} ${t(lang, 'exportModal.downloadReadme')}
                </button>
                <button class="btn btn-primary" data-action="copy-readme">
                    ${icon('copy')} ${t(lang, 'exportModal.copyReadme')}
                </button>
            </div>
        `;
    } else {
        tabBody = `
            <div class="share-cards-stack">
                <div class="share-action-card">
                    <div>
                        <h4>${t(lang, 'exportModal.shareLinkTitle')}</h4>
                        <p>${t(lang, 'exportModal.shareLinkDesc')}</p>
                    </div>
                    <button class="btn btn-primary" data-action="copy-share-link">
                        ${icon('link')} ${t(lang, 'exportModal.copyLink')}
                    </button>
                </div>

                <div class="share-action-card">
                    <div>
                        <h4>${t(lang, 'exportModal.backupTitle')}</h4>
                        <p>${t(lang, 'exportModal.backupDesc')}</p>
                    </div>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                        <button class="btn btn-secondary" data-action="export-json">
                            ${icon('download')} ${t(lang, 'exportModal.exportJson')}
                        </button>
                        <label class="btn btn-secondary" style="cursor:pointer;">
                            ${icon('upload')} ${t(lang, 'exportModal.importJson')}
                            <input type="file" accept="application/json,.json" id="import-json-input" style="display:none;">
                        </label>
                    </div>
                </div>

                <div class="share-action-card">
                    <div>
                        <h4>${t(lang, 'exportModal.printTitle')}</h4>
                        <p>${t(lang, 'exportModal.printDesc')}</p>
                    </div>
                    <button class="btn btn-secondary" data-action="print-plan">
                        ${icon('printer')} ${t(lang, 'exportModal.printBtn')}
                    </button>
                </div>
            </div>
        `;
    }

    return `
        <div class="modal-backdrop" data-modal-backdrop="true">
            <div class="modal-card wide" role="dialog" aria-modal="true">
                <div class="modal-header">
                    <div>
                        <div class="modal-eyebrow">${t(lang, 'subjectTag')}</div>
                        <h2 class="modal-title">${t(lang, 'exportModal.title')}</h2>
                        <p class="modal-subtitle">${t(lang, 'exportModal.subtitle')}</p>
                    </div>
                    <button class="btn btn-ghost btn-icon" data-action="close-modal" aria-label="${t(lang, 'actions.close')}">
                        ${icon('x')}
                    </button>
                </div>

                <div class="modal-body">
                    <div class="field-group">
                        <label class="field-label">${t(lang, 'exportModal.projectNameLabel')}</label>
                        <input type="text" class="text-input" id="project-name-input"
                            value="${escapeHtml(state.projectName || '')}"
                            placeholder="${escapeHtml(t(lang, 'exportModal.projectNamePlaceholder'))}">
                    </div>

                    <div class="export-tabs">
                        <button class="export-tab-btn ${exportTab === 'summary' ? 'active' : ''}" data-action="set-export-tab" data-export-tab="summary">
                            ${t(lang, 'exportModal.tabSummary')}
                        </button>
                        <button class="export-tab-btn ${exportTab === 'readme' ? 'active' : ''}" data-action="set-export-tab" data-export-tab="readme">
                            ${t(lang, 'exportModal.tabReadme')}
                        </button>
                        <button class="export-tab-btn ${exportTab === 'share' ? 'active' : ''}" data-action="set-export-tab" data-export-tab="share">
                            ${t(lang, 'exportModal.tabShare')}
                        </button>
                    </div>

                    <div id="export-tab-content" style="display:flex;flex-direction:column;gap:0.85rem;">
                        ${tabBody}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderModalOnly() {
    let mount = document.getElementById('modal-root');
    if (!mount) {
        mount = document.createElement('div');
        mount.id = 'modal-root';
        document.body.appendChild(mount);
    }
    if (activeModal === 'onboarding') {
        mount.innerHTML = renderTeamModalHtml(true);
    } else if (activeModal === 'team') {
        mount.innerHTML = renderTeamModalHtml(false);
    } else if (activeModal === 'export') {
        mount.innerHTML = renderExportModalHtml();
    } else {
        mount.innerHTML = '';
    }
}

// --- MAIN RENDER ---
function setupHeroObserver() {
    if (heroObserver) heroObserver.disconnect();
    const hero = document.getElementById('score-bento-hero');
    const pill = document.getElementById('mini-score-pill');
    if (!hero || !pill) {
        miniPillVisible = false;
        return;
    }
    heroObserver = new IntersectionObserver(entries => {
        const entry = entries[0];
        miniPillVisible = !entry.isIntersecting;
        const p = document.getElementById('mini-score-pill');
        if (p) p.classList.toggle('visible', miniPillVisible);
    }, { threshold: 0.05 });
    heroObserver.observe(hero);
}

function renderApp(ev) {
    const app = document.getElementById('app');
    const lang = state.lang;

    let viewHtml = '';
    if (state.ui.activeTab === 'modules') {
        viewHtml = renderModulesView(ev);
    } else if (state.ui.activeTab === 'analytics') {
        viewHtml = renderAnalyticsView(ev);
    } else if (state.ui.activeTab === 'mandatory') {
        viewHtml = renderMandatoryView(ev);
    } else if (state.ui.activeTab === 'templates') {
        viewHtml = renderTemplatesView(ev);
    }

    app.innerHTML = `
        ${renderTopbar(ev)}
        <main class="main-content">
            <div class="page-shell">
                ${viewHtml}
            </div>
        </main>
        <footer class="footer-shell">
            <div class="page-shell footer-inner">
                <div class="footer-tagline">${t(lang, 'footer.tagline')}</div>
                <div class="footer-note">${t(lang, 'footer.note')}</div>
                <div class="footer-repo-row">
                    <a class="btn btn-secondary btn-sm github-star-btn"
                        href="${GITHUB_REPO_URL}"
                        target="_blank"
                        rel="noopener noreferrer">
                        ${icon('github', 'gh-icon')}
                        ${icon('star', 'star-icon')}
                        <span>${t(lang, 'actions.starOnGithub')}</span>
                    </a>
                </div>
                <div class="footer-creators">
                    <span class="footer-creators-label">${t(lang, 'footer.madeBy')}</span>
                    <div class="footer-linkedin-list">
                        ${CREATORS.map(c => `
                            <a class="linkedin-link" href="${c.linkedin}" target="_blank" rel="noopener noreferrer">
                                ${icon('linkedin', 'linkedin-icon')}
                                <span>${escapeHtml(c.name)}</span>
                            </a>
                        `).join('')}
                    </div>
                </div>
            </div>
        </footer>
    `;

    renderModalOnly();
    setupHeroObserver();
}

// --- FILE DOWNLOAD & CLIPBOARD HELPERS ---
function copyText(text, toastKey) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(() => showToast(t(state.lang, toastKey), 'success'))
            .catch(() => fallbackCopy(text, toastKey));
    } else {
        fallbackCopy(text, toastKey);
    }
}

function fallbackCopy(text, toastKey) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
        document.execCommand('copy');
        showToast(t(state.lang, toastKey), 'success');
    } catch { /* ignore */ }
    ta.remove();
}

function downloadFile(filename, content, mime = 'text/markdown;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- EVENT DELEGATION ---
document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) {
        // Click outside modal card closes non-onboarding modal
        if (e.target.matches('[data-modal-backdrop="true"]') && activeModal && activeModal !== 'onboarding') {
            activeModal = null;
            renderModalOnly();
        }
        return;
    }

    const action = target.dataset.action;

    switch (action) {
        case 'switch-tab':
            state.ui.activeTab = target.dataset.tab;
            commitAndRender(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            break;

        case 'set-lang':
            state.lang = target.dataset.lang;
            commitAndRender(false);
            break;

        case 'set-lang-modal':
            state.lang = target.dataset.lang;
            applyThemeAndLang();
            saveStateToStorage(state);
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'toggle-theme':
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            commitAndRender(false);
            break;

        case 'toggle-theme-modal':
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            applyThemeAndLang();
            saveStateToStorage(state);
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'open-team':
            openTeamModal('team');
            break;

        case 'open-export':
            activeModal = 'export';
            renderModalOnly();
            break;

        case 'close-modal':
            activeModal = null;
            renderModalOnly();
            break;

        case 'skip-onboarding':
            skipOnboarding();
            break;

        case 'save-team':
            saveTeamDraft();
            break;

        case 'set-team-size': {
            const size = Number(target.dataset.size);
            if (size !== MIN_TEAM_SIZE && size !== MAX_TEAM_SIZE) break;
            if (size < teamDraft.length) {
                teamDraft = teamDraft.slice(0, size);
            } else if (size > teamDraft.length) {
                const defaults = createDefaultStudents(size);
                const existingIds = new Set(teamDraft.map(m => m.id));
                for (let i = teamDraft.length; i < size; i++) {
                    let nextId = defaults[i].id;
                    while (existingIds.has(nextId)) {
                        nextId = `s${Date.now().toString(36)}_${i}`;
                    }
                    existingIds.add(nextId);
                    teamDraft.push({
                        ...defaults[i],
                        id: nextId
                    });
                }
            }
            renderModalOnly();
            break;
        }

        case 'draft-remove-member': {
            if (teamDraft.length <= MIN_TEAM_SIZE) break;
            const mid = target.dataset.memberId;
            teamDraft = teamDraft.filter(m => m.id !== mid);
            renderModalOnly();
            break;
        }

        case 'draft-toggle-role': {
            const mid = target.dataset.memberId;
            const rid = target.dataset.roleId;
            const member = teamDraft.find(m => m.id === mid);
            if (!member) break;
            const roles = new Set(member.roles || ['dev']);
            if (roles.has(rid)) {
                if (roles.size > 1) roles.delete(rid);
            } else {
                roles.add(rid);
            }
            member.roles = Array.from(roles);
            renderModalOnly();
            break;
        }

        case 'draft-set-color': {
            const mid = target.dataset.memberId;
            const cid = target.dataset.colorId;
            const member = teamDraft.find(m => m.id === mid);
            if (member) {
                member.colorId = cid;
                renderModalOnly();
            }
            break;
        }

        case 'toggle-module':
            toggleModuleSelected(target.dataset.moduleId);
            break;

        case 'toggle-student':
            toggleStudentOnModule(target.dataset.moduleId, target.dataset.studentId);
            break;

        case 'toggle-expand-mod': {
            const modId = target.dataset.moduleId;
            if (state.ui.expandedModules.includes(modId)) {
                state.ui.expandedModules = state.ui.expandedModules.filter(id => id !== modId);
            } else {
                state.ui.expandedModules.push(modId);
            }
            renderApp(evaluatePlan(state, state.lang));
            break;
        }

        case 'toggle-category': {
            const catId = target.dataset.catId;
            if (state.ui.expandedCategories.includes(catId)) {
                state.ui.expandedCategories = state.ui.expandedCategories.filter(id => id !== catId);
            } else {
                state.ui.expandedCategories.push(catId);
            }
            saveStateToStorage(state);
            renderApp(evaluatePlan(state, state.lang));
            break;
        }

        case 'jump-category': {
            const catId = target.dataset.catId;
            if (!state.ui.expandedCategories.includes(catId)) {
                state.ui.expandedCategories.push(catId);
                renderApp(evaluatePlan(state, state.lang));
            }
            const el = document.getElementById(`cat-${catId}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            break;
        }

        case 'expand-all-cats':
            state.ui.expandedCategories = evaluatePlan(state, state.lang).categories.map(c => c.id);
            saveStateToStorage(state);
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'collapse-all-cats':
            state.ui.expandedCategories = [];
            saveStateToStorage(state);
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'set-filter':
            state.ui.filterType = target.dataset.filter;
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'filter-student': {
            const sid = target.dataset.studentId;
            state.ui.filterStudentId = state.ui.filterStudentId === sid ? null : sid;
            renderApp(evaluatePlan(state, state.lang));
            break;
        }

        case 'clear-student-filter':
            state.ui.filterStudentId = null;
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'clear-search':
            state.ui.search = '';
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'clear-all-filters':
            state.ui.search = '';
            state.ui.filterType = 'all';
            state.ui.filterStudentId = null;
            renderApp(evaluatePlan(state, state.lang));
            break;

        case 'alert-fix':
            applyAlertAction(target.dataset.fixType, target.dataset.moduleId);
            break;

        case 'focus-alerts': {
            const ev = evaluatePlan(state, state.lang);
            if (ev.hardAlertCount > 0) {
                const banner = document.getElementById('alerts-banner');
                if (banner) banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
                break;
            }
            const failed = ev.readinessChecks.filter(c => !c.pass);
            if (failed.length === 1 && failed[0].id === 'checklistProgress') {
                state.ui.activeTab = 'mandatory';
                commitAndRender(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                break;
            }
            if (failed.length === 1 && failed[0].id === 'rolesCovered') {
                openTeamModal('team');
                break;
            }
            state.ui.activeTab = 'analytics';
            commitAndRender(false);
            const audit = document.getElementById('readiness-audit-card');
            if (audit) audit.scrollIntoView({ behavior: 'smooth', block: 'center' });
            break;
        }

        case 'reset-plan':
            if (window.confirm(t(state.lang, 'actions.resetConfirm'))) {
                state.selections = {};
                state.customMeta = {};
                commitAndRender(false);
                showToast(t(state.lang, 'toasts.planReset'), 'success');
            }
            break;

        case 'toggle-mandatory': {
            const id = target.dataset.itemId;
            const prev = state.mandatoryChecks[id] || { done: false, owners: [] };
            const nextDone = !prev.done;
            state.mandatoryChecks[id] = {
                done: nextDone,
                owners: nextDone ? (prev.owners || []) : []
            };
            commitAndRender(false);
            break;
        }

        case 'toggle-mandatory-owner': {
            const id = target.dataset.itemId;
            const sid = target.dataset.studentId;
            const prev = state.mandatoryChecks[id] || { done: false, owners: [] };
            const validIds = new Set(state.students.map(s => s.id));
            const owners = new Set((prev.owners || []).filter(ownerId => validIds.has(ownerId)));
            if (owners.has(sid)) {
                owners.delete(sid);
            } else {
                owners.add(sid);
            }
            const nextOwners = Array.from(owners);
            state.mandatoryChecks[id] = {
                done: nextOwners.length > 0,
                owners: nextOwners
            };
            commitAndRender(false);
            break;
        }

        case 'apply-template':
            applyTemplate(target.dataset.templateId);
            break;

        case 'set-export-tab':
            exportTab = target.dataset.exportTab;
            renderModalOnly();
            break;

        case 'copy-summary':
            copyText(generateTeamSummary(state, state.lang), 'toasts.summaryCopied');
            break;

        case 'download-summary':
            downloadFile('ft_transcendence_plan.md', generateTeamSummary(state, state.lang));
            break;

        case 'copy-readme':
            copyText(generateV21Readme(state), 'toasts.readmeCopied');
            break;

        case 'download-readme':
            downloadFile('README.md', generateV21Readme(state));
            break;

        case 'copy-share-link': {
            const encoded = encodeSharePayload(state);
            const url = `${window.location.origin}${window.location.pathname}#plan=${encoded}`;
            copyText(url, 'toasts.linkCopied');
            break;
        }

        case 'export-json':
            downloadFile('ft_transcendence_v21_2_plan.json', exportPlanJson(state), 'application/json');
            break;

        case 'print-plan':
            activeModal = null;
            renderModalOnly();
            setTimeout(() => window.print(), 120);
            break;
    }
});

// Live text inputs without losing focus!
document.addEventListener('input', (e) => {
    const el = e.target;

    // 1. Live Module Search
    if (el.id === 'module-search-input') {
        state.ui.search = el.value;
        const ev = evaluatePlan(state, state.lang);
        const mount = document.getElementById('categories-stack-mount');
        if (mount) mount.innerHTML = renderCategoriesStack(ev);
        const wrap = el.closest('.search-input-wrap');
        if (wrap) {
            const existingClear = wrap.querySelector('.search-clear-btn');
            const existingKbd = wrap.querySelector('.search-kbd');
            if (el.value && !existingClear) {
                if (existingKbd) existingKbd.remove();
                const btn = document.createElement('button');
                btn.className = 'search-clear-btn';
                btn.dataset.action = 'clear-search';
                btn.setAttribute('aria-label', 'Clear');
                btn.innerHTML = icon('x');
                wrap.appendChild(btn);
            } else if (!el.value && !existingKbd) {
                if (existingClear) existingClear.remove();
                const kbd = document.createElement('span');
                kbd.className = 'search-kbd';
                kbd.textContent = t(state.lang, 'actions.searchShortcut');
                wrap.appendChild(kbd);
            }
        }
        return;
    }

    // 2. Team / Onboarding Draft Student Name Input
    if (el.dataset.draftName) {
        const mid = el.dataset.draftName;
        const idx = Number(el.dataset.draftIdx);
        const member = teamDraft.find(m => m.id === mid);
        if (member) {
            member.name = el.value;
            const avatar = document.querySelector(`[data-draft-avatar="${mid}"]`);
            if (avatar) {
                avatar.textContent = getInitials(getStudentDisplayName(member, idx, state.lang));
            }
        }
        return;
    }

    // 3. Custom Module Inline Title & Justification
    if (el.dataset.customField) {
        const modId = el.dataset.moduleId;
        const field = el.dataset.customField;
        if (!state.customMeta[modId]) state.customMeta[modId] = { title: '', justification: '' };
        state.customMeta[modId][field] = el.value;
        saveStateToStorage(state);
        if (field === 'title') {
            const titleNode = document.querySelector(`[data-mod-title-el="${modId}"]`);
            if (titleNode) {
                const mod = evaluatePlan(state, state.lang).modIndex.get(modId);
                if (mod) titleNode.textContent = getModuleDisplayTitle(mod, state, state.lang);
            }
        }
        return;
    }

    // 4. Project Name inside Export Studio
    if (el.id === 'project-name-input') {
        state.projectName = el.value;
        saveStateToStorage(state);
        const preview = document.getElementById('export-preview-area');
        if (preview) {
            preview.value = exportTab === 'readme'
                ? generateV21Readme(state)
                : generateTeamSummary(state, state.lang);
        }
    }
});

// JSON Import file change
document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'import-json-input' && el.files?.[0]) {
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const imported = parseImportedJson(String(reader.result || ''));
                Object.assign(state, imported);
                state.hasCompletedOnboarding = true;
                activeModal = null;
                commitAndRender(false);
                showToast(t(state.lang, 'toasts.jsonImported'), 'success');
            } catch {
                showToast(t(state.lang, 'toasts.jsonError'), 'error');
            }
        };
        reader.readAsText(el.files[0]);
    }
});

// Keyboard Shortcuts (Cmd/Ctrl+K search, Escape close modal)
document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeModal) return;
        if (state.ui.activeTab !== 'modules') {
            state.ui.activeTab = 'modules';
            renderApp(evaluatePlan(state, state.lang));
        }
        const input = document.getElementById('module-search-input');
        if (input) {
            input.focus();
            input.select();
        }
    } else if (e.key === 'Enter' && e.target.dataset?.draftName && (activeModal === 'onboarding' || activeModal === 'team')) {
        e.preventDefault();
        const inputs = Array.from(document.querySelectorAll('[data-draft-name]'));
        const curIdx = inputs.indexOf(e.target);
        if (curIdx >= 0 && curIdx < inputs.length - 1) {
            inputs[curIdx + 1].focus();
        } else {
            saveTeamDraft();
        }
    } else if (e.key === 'Escape' && activeModal) {
        if (activeModal === 'onboarding') {
            skipOnboarding();
        } else {
            activeModal = null;
            renderModalOnly();
        }
    }
});

// --- BOOTSTRAP ---
applyThemeAndLang();
renderApp(evaluatePlan(state, state.lang));

if (loadedFromShare) {
    showToast(t(state.lang, 'toasts.sharedLoaded'), 'success');
}
