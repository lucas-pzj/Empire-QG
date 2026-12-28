'use strict';
// ===================== MONTER EN GRADE : le grand jeu. Une fiche pour le badge (m), une pour l'uniforme (a) =====================
{
  const up = (o, k) => v => { const b = o()[k] || 0; o()[k] = cl(b + v); return o()[k] - b; }, map = o => o, moy = (...a) => a.reduce((s, x) => s + x, 0) / a.length;
  const base = x => Object.assign({id: () => M.name + M.sur, t: () => M.t, g: () => M.g === 'f' ? 'f' : 'h', fx: o => { const r = {}; for (const k in o) r[k === 'cash' ? 'cashf' : k] = o[k]; return fx(r); }, fmt: euro, cash: () => M.cash, save: () => sauve(), busy: () => Q.length, open: m => { Q.push(m); draw(); montre(); },
    modal: m => ({t: m.t, bk: x.bk(), x: m.x, c: m.c.map(c => [c.l, c.s || '', c.f || (() => null), c.dis || 0])})}, x);
  MONTS.m = mkMonter(base({nom: 'm', bk: () => M.job.k, k: () => M.job.k, on: () => M && M.job && !M.jail && jobOk(M.job) && !combo(), box: () => M.job, cle: () => (M.job.v || '') + M.job.g, g0: () => M.job.g, n: () => 5, next: () => M.job.g < 5 && (M.job.v ? gradeN(M.job.k, M.job.v, M.job.g + 1) : 'Une vraie place'), perf: () => M.job.perf, addP: up(() => M.job, 'perf'), sk: () => M.sk[skJ()] + 8, addS: v => up(() => M.sk, skJ())(v), rel: () => moy(...M.job.col.map(c => c.rel)), addR: v => { for (const c of M.job.col) c.rel = cl(c.rel + v); return v; }, pay: () => payJ(), why: () => faut(1) || '',
    riv: () => ({n: pn(col0(0)), g: col0(0).g}), men: () => ({n: pn(col0(2)), g: col0(2).g, d: 'quarante ans de badge'}), bon: () => (M.job.pat - 50) / 500, up: () => promo()}));
  const A_ = () => M.mil.S;
  MONTS.a = mkMonter(base({nom: 'a', bk: () => 'mil', k: () => 'mil', on: () => M && mil() && !M.jail && (entre(), !(A_().arr > 0) && !!AR.promNeed()), box: () => A_(), cle: () => A_().tr + A_().gr, g0: () => A_().gr, n: () => AR.isO() ? 9 : AR.armO().e.length - 1, next: () => { const n = AR.promNeed(); return n && n.to; }, perf: () => A_().note, addP: up(A_, 'note'), sk: () => moy(A_().sk.tac, A_().sk.cmd, A_().sk.san) + 8, addS: up(() => A_().sk, 'cmd'), rel: () => A_().coh, addR: up(A_, 'coh'), pay: () => AR.solde(), why: () => AR.milWhy(), bon: () => (1 - AR.df().pr * AR.bon('pr', 1)) * 0.6,
    riv: () => ({n: A_().riv.n, g: A_().riv.g || 'h'}), men: () => ({n: AR.MILM[A_().arm] || 'Perrin', g: 'h', d: 'des galons usés, et le numéro du colonel'}), up: () => fais(() => AR.promote())}));
}
