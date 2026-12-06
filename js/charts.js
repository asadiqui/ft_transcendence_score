import { MANDATORY_TARGET, BONUS_MAX, STUDENT_COLORS } from './modules.js';
import { t } from './i18n.js';

export function getColorObj(colorId) {
    return STUDENT_COLORS.find(c => c.id === colorId) || STUDENT_COLORS[0];
}

// Dual concentric SVG Progress Ring (Outer: Mandatory 0..14, Inner: Bonus 0..5)
export function renderScoreGauge(ev) {
    const outerR = 40;
    const outerC = 2 * Math.PI * outerR;
    const mandRatio = Math.min(1, ev.mandatoryPoints / MANDATORY_TARGET);
    const outerOffset = outerC * (1 - mandRatio);

    const innerR = 30;
    const innerC = 2 * Math.PI * innerR;
    const bonusRatio = Math.min(1, ev.bonusPoints / BONUS_MAX);
    const innerOffset = innerC * (1 - bonusRatio);

    const outerStroke = ev.isMandatoryValidated ? 'url(#gaugeSuccessGrad)' : 'url(#gaugeBrandGrad)';

    return `
        <div class="gauge-wrap" aria-hidden="true">
            <svg width="96" height="96" viewBox="0 0 96 96">
                <defs>
                    <linearGradient id="gaugeBrandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#6366f1"/>
                        <stop offset="100%" stop-color="#06b6d4"/>
                    </linearGradient>
                    <linearGradient id="gaugeSuccessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#10b981"/>
                        <stop offset="100%" stop-color="#34d399"/>
                    </linearGradient>
                    <linearGradient id="gaugeBonusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#f59e0b"/>
                        <stop offset="60%" stop-color="#ec4899"/>
                        <stop offset="100%" stop-color="#8b5cf6"/>
                    </linearGradient>
                </defs>
                <!-- Outer Mandatory Track -->
                <circle cx="48" cy="48" r="${outerR}" fill="none" stroke="var(--ring-track)" stroke-width="7"/>
                <circle cx="48" cy="48" r="${outerR}" fill="none"
                    stroke="${outerStroke}"
                    stroke-width="7"
                    stroke-linecap="round"
                    stroke-dasharray="${outerC.toFixed(2)}"
                    stroke-dashoffset="${outerOffset.toFixed(2)}"
                    transform="rotate(-90 48 48)"
                    style="transition: stroke-dashoffset 0.5s cubic-bezier(0.16, 1, 0.3, 1);"/>
                <!-- Inner Bonus Track -->
                <circle cx="48" cy="48" r="${innerR}" fill="none" stroke="var(--ring-track)" stroke-width="5" opacity="0.65"/>
                <circle cx="48" cy="48" r="${innerR}" fill="none"
                    stroke="url(#gaugeBonusGrad)"
                    stroke-width="5"
                    stroke-linecap="round"
                    stroke-dasharray="${innerC.toFixed(2)}"
                    stroke-dashoffset="${innerOffset.toFixed(2)}"
                    transform="rotate(-90 48 48)"
                    style="transition: stroke-dashoffset 0.55s cubic-bezier(0.16, 1, 0.3, 1);"/>
            </svg>
            <div class="gauge-center">
                <span class="gauge-number">${ev.totalPoints}</span>
                <span class="gauge-denom">/ ${MANDATORY_TARGET}${ev.isMandatoryValidated ? `+${BONUS_MAX}` : ''}</span>
            </div>
        </div>
    `;
}

// Student Workload Stacked Bar Chart (Solo pts + Shared weighted pts)
export function renderWorkloadChart(ev, lang, escapeHtml) {
    const stats = Object.values(ev.studentStats);
    const maxPts = Math.max(4, ...stats.map(s => s.effectivePoints));

    const rowsHtml = stats.map(st => {
        const col = getColorObj(st.student.colorId);
        const soloPct = (st.soloPoints / maxPts) * 100;
        const sharedPct = (st.sharedWeightedPoints / maxPts) * 100;
        const effStr = Number.isInteger(st.effectivePoints) ? st.effectivePoints : st.effectivePoints.toFixed(1);

        return `
            <div class="workload-row">
                <div class="workload-row-head">
                    <span class="workload-student-tag">
                        <span class="owner-dot" style="background:${col.hex};width:10px;height:10px;"></span>
                        <span>${escapeHtml(st.displayName)}</span>
                        <span style="color:var(--text-muted);font-weight:500;font-size:0.75rem;">
                            (${st.soloCount} ${t(lang, 'team.soloBadge')}${st.sharedCount > 0 ? ` · ${st.sharedCount} ${t(lang, 'team.sharedBadge')}` : ''})
                        </span>
                    </span>
                    <span class="mono" style="font-weight:700;font-size:0.8rem;">
                        ${effStr} ${t(lang, 'team.weightedPts')}
                        ${st.rawPoints !== st.effectivePoints ? `<span style="color:var(--text-muted);font-weight:500;"> (${st.rawPoints} ${t(lang, 'team.rawPts')})</span>` : ''}
                    </span>
                </div>
                <div class="workload-bar-bg" title="${escapeHtml(st.displayName)}: ${effStr} ${t(lang, 'team.weightedPts')}">
                    <div class="workload-seg solo" style="width:${soloPct.toFixed(1)}%;background:${col.hex};"></div>
                    <div class="workload-seg shared" style="width:${sharedPct.toFixed(1)}%;background:${col.hex};"></div>
                </div>
            </div>
        `;
    }).join('');

    return `
        <div class="workload-rows">${rowsHtml}</div>
        <div class="chart-legend">
            <span class="legend-item">
                <span class="legend-swatch" style="background:var(--brand-primary);"></span>
                ${t(lang, 'analytics.soloLoad')}
            </span>
            <span class="legend-item">
                <span class="legend-swatch" style="background:var(--brand-primary);opacity:0.55;background-image:repeating-linear-gradient(-45deg,transparent,transparent 3px,rgba(255,255,255,0.4) 3px,rgba(255,255,255,0.4) 6px);"></span>
                ${t(lang, 'analytics.sharedLoad')}
            </span>
        </div>
    `;
}

// Category Points Horizontal Bar Chart
export function renderCategoryChart(ev, lang, escapeHtml) {
    const entries = Object.values(ev.categoryStats).filter(c => c.points > 0).sort((a, b) => b.points - a.points);
    if (entries.length === 0) {
        return `<p style="color:var(--text-muted);font-size:0.84rem;">${t(lang, 'analytics.noDataDesc')}</p>`;
    }
    const maxPts = Math.max(2, ...entries.map(e => e.points));

    return `
        <div class="cat-dist-list">
            ${entries.map(entry => {
                const pct = (entry.points / maxPts) * 100;
                return `
                    <div class="cat-dist-row">
                        <span class="cat-dist-label" title="${escapeHtml(entry.category.title[lang])}">
                            ${escapeHtml(entry.category.code)} ${escapeHtml(entry.category.title[lang])}
                        </span>
                        <div class="progress-track" style="height:10px;">
                            <div class="progress-fill" style="width:${pct.toFixed(1)}%;background:${entry.category.accent};"></div>
                        </div>
                        <span class="mono" style="text-align:right;font-weight:700;font-size:0.78rem;">
                            +${entry.points} ${t(lang, 'score.pointsUnit')}
                        </span>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}
