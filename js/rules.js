import { CATEGORIES, MANDATORY_TARGET, BONUS_MAX, TEAM_ROLES, MANDATORY_CHECKLIST } from './modules.js';
import { t } from './i18n.js';

export function getPoints(type) {
    return type === 'Major' ? 2 : 1;
}

export function getAllCategoriesWithCustom() {
    return CATEGORIES;
}

export function buildModuleIndex(state) {
    const map = new Map();
    const cats = getAllCategoriesWithCustom(state);
    for (const cat of cats) {
        for (const mod of cat.modules) {
            map.set(mod.id, { ...mod, categoryId: cat.id, categoryCode: cat.code, category: cat });
        }
    }
    return map;
}

export function getModuleDisplayTitle(mod, state, lang) {
    if (mod.isCustom && state.customMeta?.[mod.id]?.title?.trim()) {
        return state.customMeta[mod.id].title.trim();
    }
    return mod.title[lang] || mod.title.en;
}

export function getStudentDisplayName(student, index, lang) {
    const trimmed = (student.name || '').trim();
    if (trimmed) return trimmed;
    return t(lang, 'team.defaultStudent', { n: index + 1 });
}

export function getInitials(name) {
    const clean = (name || '').trim();
    if (!clean) return '?';
    const parts = clean.split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
}

export function evaluatePlan(state, lang = 'en') {
    const categories = getAllCategoriesWithCustom(state);
    const modIndex = buildModuleIndex(state);
    const selections = state.selections || {}; // { [moduleId]: string[] (studentIds) }
    const selectedIds = Object.keys(selections).filter(id => modIndex.has(id));
    const selectedSet = new Set(selectedIds);
    const studentIdSet = new Set(state.students.map(s => s.id));

    let totalPoints = 0;
    let majorCount = 0;
    let minorCount = 0;
    let sharedModuleCount = 0;
    let unassignedCount = 0;

    // Student metrics accumulator
    const studentStats = {};
    state.students.forEach((s, idx) => {
        studentStats[s.id] = {
            student: s,
            index: idx,
            displayName: getStudentDisplayName(s, idx, lang),
            moduleIds: [],
            soloCount: 0,
            sharedCount: 0,
            rawPoints: 0,
            soloPoints: 0,
            sharedWeightedPoints: 0,
            effectivePoints: 0
        };
    });

    // Category metrics accumulator
    const categoryStats = {};
    categories.forEach(cat => {
        categoryStats[cat.id] = {
            category: cat,
            selectedCount: 0,
            totalCount: cat.modules.length,
            points: 0,
            majorCount: 0,
            minorCount: 0
        };
    });

    for (const id of selectedIds) {
        const mod = modIndex.get(id);
        const pts = getPoints(mod.type);
        totalPoints += pts;
        if (mod.type === 'Major') majorCount++;
        else minorCount++;

        const catStat = categoryStats[mod.categoryId];
        if (catStat) {
            catStat.selectedCount++;
            catStat.points += pts;
            if (mod.type === 'Major') catStat.majorCount++;
            else catStat.minorCount++;
        }

        const owners = (selections[id] || []).filter(sid => studentIdSet.has(sid));
        if (owners.length === 0) {
            unassignedCount++;
        } else if (owners.length === 1) {
            const st = studentStats[owners[0]];
            st.moduleIds.push(id);
            st.soloCount++;
            st.rawPoints += pts;
            st.soloPoints += pts;
            st.effectivePoints += pts;
        } else {
            sharedModuleCount++;
            const split = pts / owners.length;
            owners.forEach(sid => {
                const st = studentStats[sid];
                st.moduleIds.push(id);
                st.sharedCount++;
                st.rawPoints += pts;
                st.sharedWeightedPoints += split;
                st.effectivePoints += split;
            });
        }
    }

    // Score tiers per v21.2 Chapter IV & VII
    const mandatoryPoints = Math.min(totalPoints, MANDATORY_TARGET);
    const isMandatoryValidated = totalPoints >= MANDATORY_TARGET;
    const bonusPoints = isMandatoryValidated ? Math.min(totalPoints - MANDATORY_TARGET, BONUS_MAX) : 0;
    const bufferPoints = totalPoints > (MANDATORY_TARGET + BONUS_MAX) ? totalPoints - (MANDATORY_TARGET + BONUS_MAX) : 0;
    const remainingForMandatory = Math.max(0, MANDATORY_TARGET - totalPoints);

    // Rule & Dependency Validator
    const alerts = [];
    const alertsByModule = {};
    const seenPairs = new Set();

    const pushAlert = (alert, modIds) => {
        alerts.push(alert);
        modIds.forEach(mid => {
            if (!alertsByModule[mid]) alertsByModule[mid] = [];
            alertsByModule[mid].push(alert);
        });
    };

    for (const id of selectedIds) {
        const mod = modIndex.get(id);
        const modTitle = getModuleDisplayTitle(mod, state, lang);

        // Hard dependencies
        if (mod.requires) {
            for (const depId of mod.requires) {
                if (!selectedSet.has(depId)) {
                    const depMod = modIndex.get(depId);
                    if (!depMod) continue;
                    const depTitle = getModuleDisplayTitle(depMod, state, lang);
                    pushAlert({
                        id: `req:${id}:${depId}`,
                        severity: 'error',
                        kind: 'dependency',
                        moduleId: id,
                        targetId: depId,
                        message: t(lang, 'warnings.missingDep', { mod: modTitle, dep: depTitle }),
                        action: { type: 'add', moduleId: depId, label: `${t(lang, 'actions.addDep')} “${depTitle}”` }
                    }, [id]);
                }
            }
        }

        // Soft recommended dependencies
        if (mod.recommends) {
            for (const depId of mod.recommends) {
                if (!selectedSet.has(depId)) {
                    const depMod = modIndex.get(depId);
                    if (!depMod) continue;
                    const depTitle = getModuleDisplayTitle(depMod, state, lang);
                    pushAlert({
                        id: `rec:${id}:${depId}`,
                        severity: 'info',
                        kind: 'recommendation',
                        moduleId: id,
                        targetId: depId,
                        message: t(lang, 'warnings.softDep', { mod: modTitle, dep: depTitle }),
                        action: { type: 'add', moduleId: depId, label: `${t(lang, 'actions.addDep')} “${depTitle}”` }
                    }, [id]);
                }
            }
        }

        // Hard incompatibilities
        if (mod.incompatibleWith) {
            for (const conflictId of mod.incompatibleWith) {
                if (selectedSet.has(conflictId)) {
                    const pairKey = [id, conflictId].sort().join('::');
                    if (seenPairs.has(pairKey)) continue;
                    seenPairs.add(pairKey);
                    const cMod = modIndex.get(conflictId);
                    const cTitle = getModuleDisplayTitle(cMod, state, lang);
                    pushAlert({
                        id: `inc:${pairKey}`,
                        severity: 'error',
                        kind: 'conflict',
                        moduleId: id,
                        targetId: conflictId,
                        message: t(lang, 'warnings.conflict', { a: modTitle, b: cTitle }),
                        action: { type: 'remove', moduleId: conflictId, label: `${t(lang, 'actions.removeConflict')} “${cTitle}”` }
                    }, [id, conflictId]);
                }
            }
        }

        // Framework overlap warning (don't double-count Major fullstack + Minor frontend/backend)
        if (mod.id === 'web-fullstack-frameworks' && mod.overlapsWith) {
            for (const minorId of mod.overlapsWith) {
                if (selectedSet.has(minorId)) {
                    const minorMod = modIndex.get(minorId);
                    const minorTitle = getModuleDisplayTitle(minorMod, state, lang);
                    pushAlert({
                        id: `ovl:${id}:${minorId}`,
                        severity: 'warning',
                        kind: 'overlap',
                        moduleId: id,
                        targetId: minorId,
                        message: t(lang, 'warnings.frameworkOverlap', { major: modTitle, minor: minorTitle }),
                        action: { type: 'remove', moduleId: minorId, label: `${t(lang, 'actions.removeConflict')} “${minorTitle}”` }
                    }, [id, minorId]);
                }
            }
        }
    }

    const hardAlertCount = alerts.filter(a => a.severity === 'error' || a.severity === 'warning').length;

    // Role coverage check (v21.2 Chapter II.1.1: PO, PM, Tech Lead)
    const requiredRoles = TEAM_ROLES.filter(r => r.required);
    const coveredRoles = new Set();
    state.students.forEach(s => (s.roles || []).forEach(r => coveredRoles.add(r)));
    const missingRoles = requiredRoles.filter(r => !coveredRoles.has(r.id));

    // Workload balance metric
    const effValues = Object.values(studentStats).map(s => s.effectivePoints);
    const avgEff = effValues.length ? effValues.reduce((a, b) => a + b, 0) / effValues.length : 0;
    const maxEff = effValues.length ? Math.max(...effValues) : 0;
    const minEff = effValues.length ? Math.min(...effValues) : 0;
    const workloadSpread = maxEff - minEff;
    const activeStudentsCount = Object.values(studentStats).filter(s => s.moduleIds.length > 0).length;

    // Mandatory checklist completion
    const mandatoryDoneCount = MANDATORY_CHECKLIST.filter(item => state.mandatoryChecks?.[item.id]?.done).length;
    const mandatoryTotalCount = MANDATORY_CHECKLIST.length;

    // Comprehensive v21.2 Readiness & Rule Validation
    const isTeamSizeValid = state.students.length === 4 || state.students.length === 5;
    const hasSelectedModules = selectedIds.length > 0;
    const readinessChecks = [
        {
            id: 'mandatoryPts',
            pass: isMandatoryValidated,
            label: t(lang, 'analytics.readinessChecks.mandatoryPts'),
            detail: `${mandatoryPoints}/${MANDATORY_TARGET}`
        },
        {
            id: 'noConflicts',
            pass: hasSelectedModules && hardAlertCount === 0,
            label: t(lang, 'analytics.readinessChecks.noConflicts'),
            detail: hasSelectedModules ? `${hardAlertCount}` : '—'
        },
        {
            id: 'rolesCovered',
            pass: isTeamSizeValid && missingRoles.length === 0,
            label: t(lang, 'analytics.readinessChecks.rolesCovered'),
            detail: missingRoles.length === 0 ? 'PO · PM · TL' : missingRoles.map(r => r.code).join(', ')
        },
        {
            id: 'allAssigned',
            pass: hasSelectedModules && unassignedCount === 0,
            label: t(lang, 'analytics.readinessChecks.allAssigned'),
            detail: `${selectedIds.length - unassignedCount}/${selectedIds.length}`
        },
        {
            id: 'everyoneActive',
            pass: isTeamSizeValid && activeStudentsCount === state.students.length,
            label: t(lang, 'analytics.readinessChecks.everyoneActive'),
            detail: `${activeStudentsCount}/${state.students.length}`
        },
        {
            id: 'checklistProgress',
            pass: mandatoryDoneCount === mandatoryTotalCount,
            label: t(lang, 'analytics.readinessChecks.checklistProgress'),
            detail: `${mandatoryDoneCount}/${mandatoryTotalCount}`
        }
    ];
    const passedRulesCount = readinessChecks.filter(c => c.pass).length;
    const totalRulesCount = readinessChecks.length;
    const allRulesSatisfied = passedRulesCount === totalRulesCount;

    return {
        categories,
        modIndex,
        selectedIds,
        selectedSet,
        totalPoints,
        mandatoryPoints,
        isMandatoryValidated,
        bonusPoints,
        bufferPoints,
        remainingForMandatory,
        majorCount,
        minorCount,
        selectedCount: selectedIds.length,
        sharedModuleCount,
        unassignedCount,
        studentStats,
        categoryStats,
        alerts,
        alertsByModule,
        hardAlertCount,
        missingRoles,
        isTeamSizeValid,
        readinessChecks,
        passedRulesCount,
        totalRulesCount,
        allRulesSatisfied,
        avgEff,
        maxEff,
        minEff,
        workloadSpread,
        activeStudentsCount,
        mandatoryDoneCount,
        mandatoryTotalCount
    };
}
