import { STUDENT_COLORS, CATEGORIES } from './modules.js';

const STORAGE_KEY = 'ft_transcendence_v21_2_state';
const LEGACY_V19_KEY = 'ft_transcendence_v19_state';

function detectInitialLang() {
    const navLang = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en').toLowerCase();
    return navLang.startsWith('fr') ? 'fr' : 'en';
}

function detectInitialTheme() {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
    }
    return 'dark';
}

export const MIN_TEAM_SIZE = 4;
export const MAX_TEAM_SIZE = 5;

export function createDefaultStudents(count = 5) {
    const safeCount = count === MIN_TEAM_SIZE ? MIN_TEAM_SIZE : MAX_TEAM_SIZE;
    const rolePresets = [
        ['po', 'dev'],
        ['pm', 'dev'],
        ['tl', 'dev'],
        ['dev'],
        ['dev']
    ];
    return Array.from({ length: safeCount }, (_, idx) => ({
        id: `s${idx + 1}`,
        name: '', // Empty => localized default "Student N" / "Étudiant N" until user enters custom name
        colorId: STUDENT_COLORS[idx % STUDENT_COLORS.length].id,
        roles: rolePresets[idx] ? [...rolePresets[idx]] : ['dev']
    }));
}

export function normalizeStudents(list) {
    if (!Array.isArray(list) || list.length === 0) {
        return createDefaultStudents(MAX_TEAM_SIZE);
    }
    const trimmed = list.slice(0, MAX_TEAM_SIZE).map((s, idx) => ({
        id: String(s.id || `s${idx + 1}`),
        name: typeof s.name === 'string' ? s.name : '',
        colorId: STUDENT_COLORS.some(c => c.id === s.colorId) ? s.colorId : STUDENT_COLORS[idx % STUDENT_COLORS.length].id,
        roles: Array.isArray(s.roles) && s.roles.length > 0 ? s.roles : ['dev']
    }));
    if (trimmed.length < MIN_TEAM_SIZE) {
        const defaults = createDefaultStudents(MIN_TEAM_SIZE);
        const existingIds = new Set(trimmed.map(s => s.id));
        for (let i = trimmed.length; i < MIN_TEAM_SIZE; i++) {
            let candidateId = defaults[i].id;
            while (existingIds.has(candidateId)) {
                candidateId = `s${i + 1}_${Date.now().toString(36)}`;
            }
            existingIds.add(candidateId);
            trimmed.push({ ...defaults[i], id: candidateId });
        }
    }
    return trimmed;
}

export function createInitialState() {
    return {
        version: '21.2',
        lang: detectInitialLang(),
        theme: detectInitialTheme(),
        projectName: '',
        hasCompletedOnboarding: false,
        students: createDefaultStudents(5),
        selections: {}, // { [moduleId]: string[] (studentIds) }
        customMeta: {}, // { [moduleId]: { title: string, justification: string } }
        mandatoryChecks: {}, // { [itemId]: { done: boolean, owners: string[] } }
        ui: {
            activeTab: 'modules', // 'modules' | 'analytics' | 'mandatory' | 'templates'
            search: '',
            filterType: 'all', // 'all' | 'selected' | 'unselected' | 'major' | 'minor' | 'shared' | 'unassigned' | 'warnings'
            filterStudentId: null,
            expandedCategories: CATEGORIES.map(c => c.id),
            expandedModules: []
        }
    };
}

// Legacy v19 index-based key migration map ("catIndex-modIndex" -> new stable module ID)
function migrateLegacyV19(legacyRaw) {
    try {
        const legacy = JSON.parse(legacyRaw);
        const migrated = createInitialState();
        if (typeof legacy.darkMode === 'boolean') {
            migrated.theme = legacy.darkMode ? 'dark' : 'light';
        }
        if (legacy.assignments && typeof legacy.assignments === 'object') {
            Object.entries(legacy.assignments).forEach(([key, studentNum]) => {
                const [catIdx, modIdx] = key.split('-').map(Number);
                const cat = CATEGORIES[catIdx];
                const mod = cat?.modules?.[modIdx];
                if (mod) {
                    const sid = `s${studentNum}`;
                    migrated.selections[mod.id] = [sid];
                }
            });
        }
        return migrated;
    } catch {
        return null;
    }
}

// UTF-8 safe base64url encode/decode for zero-backend Netlify shareable links
export function encodeSharePayload(state) {
    const payload = {
        v: '21.2',
        p: state.projectName || '',
        st: state.students.map(s => ({
            i: s.id,
            n: s.name || '',
            c: s.colorId,
            r: s.roles || ['dev']
        })),
        sel: state.selections || {},
        cm: state.customMeta || {},
        mc: state.mandatoryChecks || {}
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach(b => { binary += String.fromCharCode(b); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSharePayload(encoded) {
    try {
        let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) base64 += '=';
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const json = new TextDecoder().decode(bytes);
        const data = JSON.parse(json);
        if (!data || !Array.isArray(data.st)) return null;
        return {
            projectName: typeof data.p === 'string' ? data.p : '',
            students: normalizeStudents(data.st.map((s, idx) => ({
                id: String(s.i || `s${idx + 1}`),
                name: typeof s.n === 'string' ? s.n : '',
                colorId: STUDENT_COLORS.some(c => c.id === s.c) ? s.c : STUDENT_COLORS[idx % STUDENT_COLORS.length].id,
                roles: Array.isArray(s.r) ? s.r : ['dev']
            }))),
            selections: (data.sel && typeof data.sel === 'object') ? data.sel : {},
            customMeta: (data.cm && typeof data.cm === 'object') ? data.cm : {},
            mandatoryChecks: (data.mc && typeof data.mc === 'object') ? data.mc : {}
        };
    } catch {
        return null;
    }
}

export function loadStateFromStorage() {
    const base = createInitialState();

    // 1. Check URL hash first for shared plans (#plan=...)
    let loadedFromShare = false;
    const hash = window.location.hash || '';
    if (hash.startsWith('#plan=')) {
        const decoded = decodeSharePayload(hash.slice('#plan='.length));
        if (decoded) {
            // Preserve local theme/lang preference if saved
            try {
                const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
                if (existing.lang) base.lang = existing.lang;
                if (existing.theme) base.theme = existing.theme;
            } catch { /* ignore */ }
            Object.assign(base, decoded);
            base.hasCompletedOnboarding = true;
            loadedFromShare = true;
            // Clean hash gently so reload doesn't overwrite subsequent edits
            try {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
            } catch { /* ignore */ }
            return { state: base, loadedFromShare };
        }
    }

    // 2. Check v21.2 localStorage
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                state: {
                    ...base,
                    lang: parsed.lang || base.lang,
                    theme: parsed.theme || base.theme,
                    projectName: parsed.projectName || '',
                    hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
                    students: normalizeStudents(parsed.students),
                    selections: parsed.selections || {},
                    customMeta: parsed.customMeta || {},
                    mandatoryChecks: parsed.mandatoryChecks || {},
                    ui: {
                        ...base.ui,
                        expandedCategories: Array.isArray(parsed.expandedCategories)
                            ? parsed.expandedCategories
                            : base.ui.expandedCategories
                    }
                },
                loadedFromShare: false
            };
        }
    } catch { /* ignore corrupted storage */ }

    // 3. Fallback: migrate legacy v19 state if present
    try {
        const legacyRaw = localStorage.getItem(LEGACY_V19_KEY);
        if (legacyRaw) {
            const migrated = migrateLegacyV19(legacyRaw);
            if (migrated) return { state: migrated, loadedFromShare: false };
        }
    } catch { /* ignore */ }

    return { state: base, loadedFromShare };
}

export function saveStateToStorage(state) {
    try {
        const toSave = {
            version: '21.2',
            lang: state.lang,
            theme: state.theme,
            projectName: state.projectName,
            hasCompletedOnboarding: state.hasCompletedOnboarding,
            students: state.students,
            selections: state.selections,
            customMeta: state.customMeta,
            mandatoryChecks: state.mandatoryChecks,
            expandedCategories: state.ui.expandedCategories
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch { /* quota or private mode */ }
}

export function exportPlanJson(state) {
    return JSON.stringify({
        schema: 'ft_transcendence_planner_v21_2',
        exportedAt: new Date().toISOString(),
        projectName: state.projectName,
        students: state.students,
        selections: state.selections,
        customMeta: state.customMeta,
        mandatoryChecks: state.mandatoryChecks
    }, null, 2);
}

export function parseImportedJson(rawText) {
    const data = JSON.parse(rawText);
    
    if (
        !data ||
        !Array.isArray(data.students) ||
        !data.selections ||
        typeof data.selections !== 'object' ||
        Array.isArray(data.selections)
    ) {
        throw new Error('Invalid plan schema');
    }

    for (const [moduleId, owners] of Object.entries(data.selections)) {
        if (
            !Array.isArray(owners) ||
            !owners.every(id => typeof id === 'string')
        ) {
            throw new Error(`Invalid owners for module: ${moduleId}`);
        }
    }

    return {
        projectName: typeof data.projectName === 'string'
            ? data.projectName : '',
        students: normalizeStudents(data.students),
        selections: data.selections,
        customMeta: data.customMeta || {},
        mandatoryChecks: data.mandatoryChecks || {}
    };
}
