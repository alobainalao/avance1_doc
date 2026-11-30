import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq, Cita } from '../slides-avance3/ui.jsx';
import { useFases, reducida, suave } from '../slides-avance3/anim.js';
import { usePublica, Notas } from '../slides-avance3/version.jsx';
import { TC2D } from '../slides-avance3/trustConstr2d.js';

// Restricciones: por qué no proyectar (versión simplificada; revisión del 28-nov-2026, 2.ª, pedida por el usuario). Cuatro
// fases: el conjunto admisible (cotas y restricciones acopladas), recortar no basta, proyectar (un problema cuadrático con
// 360 desigualdades) y la barrera como alternativa, en el mismo esquema (29-nov: niveles de Ĵ − μΣ log s_i, paso que queda
// dentro y camino central; antes era una figura 1D aparte que no mostraba por qué sustituye a la proyección); el inicio, el gradiente y el algoritmo van en la lámina siguiente, que usa
// el MISMO esquema 2D: el pentágono, el cuadrático Ĵ y la escala de trustConstr2d.js (codigo/scripts/exportar_trust_constr_2d.py).
// El ejemplo es exacto en ese esquema: desde u_k = (0.6, 0.3), ũ = u_k − ρ∇Ĵ(u_k) con ρ = 0.25 sale del conjunto; recortar a
// las cotas da (1, 1), que sigue fuera del lado acoplado u₁ + u₂ ≤ 1.25; la proyección es el pie de la perpendicular a ese lado
// (única restricción activa, multiplicador > 0). Tiempo de la proyección medido el 26-nov-2026 sobre la serie 33 (SLSQP, 73
// variables): 0.01–12 s, media 2.1 s por iteración. Restricciones de codigo/fenicsx/adjoint.py:optimize_fenicsx (Bounds y dos
// LinearConstraint de funtions/water_supply.py: supply_constraint y pump_duty_constraint). Mecanismos de SciPy 1.17.1 que
// mantienen los iterados dentro (scipy/optimize/_trustregion_constr): fracción a la frontera τ = 0.995 en
// tr_interior_point.py:301 y 329–330; holgura = c(x) con keep_feasible y barrera +∞ si se viola, tr_interior_point.py:106–109;
// paso rechazado si la razón de reducción < 1e-8, equality_constrained_sqp.py:52, 168, 211 y 229; μ ← 0.2 μ,
// tr_interior_point.py:304 y 351.
const M = (t) => <InlineMath math={t} />;
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', VALIDO = 'var(--a3-valido)', GRIS = 'var(--a3-estrato)', RIEGO = 'var(--a3-riego)';

// Esquema 2D de la lámina siguiente: Ĵ(u) = ½(ξ² + Kη²) en los ejes girados th grados con centro en el mínimo libre m.
const { m: MIN, th: TH, K: KJ } = TC2D;
const CO = Math.cos(TH * Math.PI / 180), SE = Math.sin(TH * Math.PI / 180);
const gradJ = u => {
    const d = [u[0] - MIN[0], u[1] - MIN[1]], xi = d[0] * CO + d[1] * SE, eta = -d[0] * SE + d[1] * CO;
    return [xi * CO - KJ * eta * SE, xi * SE + KJ * eta * CO];
};
const UK = [0.6, 0.3], RHO = 0.25;
const UT = UK.map((v, i) => v - RHO * gradJ(UK)[i]);                       // punto de prueba, fuera
const RECORTE = UT.map(v => Math.min(1, Math.max(0, v)));                  // recortar a las cotas: (1, 1)
const EXCESO = (UT[0] + UT[1] - TC2D.b[0]) / 2;
const PROY = [UT[0] - EXCESO, UT[1] - EXCESO];                             // pie de la perpendicular a u₁ + u₂ = 1.25
const f2 = v => v.toFixed(2);

const W = 760, H = 640, S = 500, X0 = 60, Y0 = 600;
const sx = u => X0 + (u + 0.06) * S, sy = u => Y0 - (u + 0.06) * S;
const MARCO = [[-0.06, -0.06], [1.14, -0.06], [1.14, 1.1], [-0.06, 1.1]];
const camino = pts => pts.map((q, i) => `${i ? 'L' : 'M'}${sx(q[0]).toFixed(1)},${sy(q[1]).toFixed(1)}`).join(' ') + ' Z';
const NIVELES = [0.02, 0.06, 0.12, 0.2, 0.28, 0.4, 0.56, 0.76, 1.0, 1.3, 1.65, 2.05, 2.5, 3.11, 3.8];
const LADOS = [[0, 1, 'cota'], [1, 2, 'cota'], [2, 3, 'acoplada'], [3, 4, 'acoplada'], [4, 0, 'cota']];
const clamp = v => Math.max(0, Math.min(1, v));
const halo = { paintOrder: 'stroke', stroke: 'var(--sl-bg)', strokeWidth: 5, strokeLinejoin: 'round' };

// a la derecha, de dónde sale cada número (funtions/optimizador.py:conjunto_admisible con la configuración: 73 cotas inferiores y
// 73 superiores finitas, 72 filas del tanque con las dos cotas, 70 ventanas del ciclo con la cota superior)
const eqU = g => String.raw`\begin{aligned}\mathcal U_{ad}=\{u\in\mathbb R^{73}:\ &0\le Q_n\le\overline Q_n,\ \ z_{\min}\le z_p\le z_{\max}&&\textcolor{${g}}{\text{cotas: }2\times73=146}\\
&0\le S_n(u)\le S_{\max},\ \ n=1,\dots,72&&\textcolor{${g}}{\text{tanque: }2\times72=144}\\
&\textstyle\sum_{k=n}^{n+2}Q_k\le 3f_d\,Q_{\max},\ \ n=1,\dots,70\ \}&&\textcolor{${g}}{\text{ciclo: }72-3+1=70}\\
&&&\textcolor{${g}}{\text{total: }360}\end{aligned}`;
const eqRecorte = String.raw`\tilde u=u_k-\rho\,\nabla\hat J(u_k),\qquad S_n(u)=S_0+V_s\Delta t\sum_{k\le n}Q_k-\sum_{k\le n}d_k`;
const eqProy = String.raw`P_{\mathcal U_{ad}}(\tilde u)=\arg\min_{u\in\mathcal U_{ad}}\ \tfrac12\,\|u-\tilde u\|^2\qquad(146+144+70=360\ \text{desigualdades})`;
const eqBarrera = String.raw`\min_{u,\ \mathbf s>0}\ \hat J(u)-\mu\sum_i\log s_i\quad\text{s.a.}\quad \mathbf c(u)-\mathbf s=0`;

const FASES = [
    { n: 'El problema', dur: 1.6, eq: g => eqU(g),
      p: <>Se busca el mínimo de {M('\\hat J')} dentro de {M('\\mathcal U_{ad}')}: 73 variables y 360 desigualdades. Las del tanque y del ciclo
          mezclan caudales: son los lados <b style={{ color: RIEGO }}>oblicuos</b> del esquema. El mínimo libre (×) cae fuera, así que el óptimo está en el borde.</>,
      d: <>{M('u=(Q_1,\\dots,Q_{72},z_p)\\in\\mathbb R^{73}')}. Las cotas son {M('0\\le Q_n\\le\\overline Q_n')} (disponibilidad de la bomba) y{' '}
          {M('z_{\\min}\\le z_p\\le z_{\\max}')}; el tanque, {M('0\\le S_n(u)\\le S_{\\max}')} en cada paso; el ciclo, lo bombeado en cada ventana de{' '}
          {M('N_w=3')} pasos. En el esquema 2D de esta lámina y la siguiente, la caja {M('0\\le u_1,u_2\\le1')} y dos restricciones acopladas{' '}
          {M('u_1+u_2\\le1.25')} y {M('-0.6u_1+u_2\\le0.62')}, que mezclan las dos variables como el tanque mezcla los caudales. Cada familia,
          con su fórmula, su cuenta, los valores de la configuración y cuáles están activas en el óptimo de R1: lámina «Estudio · Las 360
          desigualdades», al final.</> },
    { n: 'Un paso sale', dur: 2.0, eq: () => eqRecorte,
      p: <>Un paso de gradiente, {M('\\tilde u=u_k-\\rho\\nabla\\hat J(u_k)')}, sale del conjunto. Recortar cada variable a sus cotas no lo devuelve:
          sigue fuera del lado oblicuo, porque {M('S_n')} depende de todos los caudales anteriores.</>,
      d: <>Desde {M(`u_k=(${UK.join(',\\,')})`)}, el paso {M('\\tilde u=u_k-\\rho\\nabla\\hat J(u_k)')} con {M(`\\rho=${RHO}`)} llega a{' '}
          {M(`(${f2(UT[0])},\\,${f2(UT[1])})`)}. Recortar componente a componente, {M('\\min\\{1,\\max\\{0,\\tilde u_i\\}\\}')}, da{' '}
          {M(`(${f2(RECORTE[0])},\\,${f2(RECORTE[1])})`)}: cumple las cotas, pero {M('u_1+u_2=2>1.25')}. En el acuífero: recortar un{' '}
          {M('Q_n')} cambia {M('S_n,S_{n+1},\\dots')}, y el tanque puede vaciarse o desbordarse muchos pasos después.</> },
    { n: 'Proyectar: caro', dur: 1.8, eq: () => eqProy,
      p: <>Lo correcto es el punto admisible más cercano: aquí mueve las dos componentes. En el acuífero es un problema cuadrático con las 360
          desigualdades de {M('\\mathcal U_{ad}')} (146 cotas, 144 del tanque y 70 del ciclo) que habría que resolver en cada punto de prueba. Por eso el método no proyecta.</>,
      d: <>La proyección es el pie de la perpendicular al lado activo:{' '}
          {M(`P(\\tilde u)=(${f2(PROY[0])},\\,${f2(PROY[1])})`)}, con {M('\\tilde u-P(\\tilde u)')} paralelo a la normal {M('(1,1)')} y
          multiplicador {M(f2(EXCESO))} ≥ 0: cumple las KKT de la proyección. Es convexa, con solución única, pero sin fórmula cerrada: se
          resuelve de forma iterativa (SLSQP: 0.01 a 12 s, 2.1 s de media, en la serie 33). El gradiente proyectado la necesitaría en cada
          iteración y en cada punto de prueba, con precisión suficiente para no salir del conjunto.</> },
    { n: 'Barrera: no salir', dur: 2.4, eq: () => eqBarrera, id: 'barrera',
      p: <>En vez de salir y volver, se cambia la función: a {M('\\hat J')} se suma {M('-\\mu\\sum_i\\log s_i')}, que crece sin cota junto a cada
          borde ({M('s_i\\to0')}). Sus curvas de nivel se cierran dentro de {M('\\mathcal U_{ad}')}: el paso (verde) ya no sale y no hay nada que
          proyectar. Al bajar {M('\\mu')}, su mínimo ◇ recorre el camino central hasta el óptimo ● del borde.</>,
      d: <>Cada desigualdad {M('c_i(u)\\ge0')} de {M('\\mathcal U_{ad}')} (cotas, tanque y ciclo) se escribe {M('c_i(u)=s_i')} con una holgura{' '}
          {M('s_i>0')}: el margen hasta el borde, en las unidades de esa restricción. {M('\\mu>0')} no es un margen: es el peso de la barrera.
          Se usa {M('-\\log')} porque tiende a {M('+\\infty')} cuando {M('s_i\\to0^+')}, es suave y convexa, y la optimalidad de cada subproblema
          da las KKT perturbadas {M('\\lambda_is_i=\\mu')}: en la figura, el mínimo con barrera queda a {M('\\mu/\\lambda')} del borde, y con{' '}
          {M('\\mu\\leftarrow\\mu/5')} llega a él. En el esquema, con {M('\\mu=0.1')}: las curvas de nivel de {M('\\hat J-\\mu\\sum_i\\log s_i')} son
          cerradas y están dentro del pentágono; el paso de Newton sobre esa función desde {M('u_k')}, limitado además a 0.995 del margen hasta el
          borde (fracción a la frontera), cae dentro. Donde la proyección resolvía un problema cuadrático con las 360 desigualdades, aquí basta
          un paso más corto: lo que cuesta es solo comparar {M('s_i')} con el paso. La lámina siguiente recorre las iteraciones.</> },
];
const BARRERA = 3;       // fase de la barrera, en el mismo esquema 2D

// Barrera en el mismo esquema (fase 4): φ_μ(u) = Ĵ(u) − μ Σ log g_i(u), con g_i = b_i − a_i·u ≥ 0 las seis desigualdades del
// pentágono (cuatro cotas y las dos acopladas). Su mínimo ◇(μ), por Newton, coincide con el camino central de trust-constr
// (TC2D.camino_central: μ = 0.1 → (0.593, 0.583)). Las curvas de nivel se trazan por bisección en rayos desde ◇: φ_μ es convexa,
// así que cada rayo corta cada nivel una sola vez. El paso desde u_k es el de Newton sobre φ_μ con retroceso (se divide entre 2
// hasta que φ_μ baja): queda en (0.68, 0.46), dentro; el paso completo cruzaría el lado acoplado y φ_μ valdría +∞ allí.
const AG = [[-1, 0], [1, 0], [0, -1], [0, 1], ...TC2D.A], BG = [0, 1, 0, 1, ...TC2D.b];
const MU_B = 0.1;
const Jv = u => { const d = [u[0] - MIN[0], u[1] - MIN[1]], xi = d[0] * CO + d[1] * SE, eta = -d[0] * SE + d[1] * CO; return 0.5 * (xi * xi + KJ * eta * eta); };
const HJ = [[CO * CO + KJ * SE * SE, CO * SE - KJ * SE * CO], [CO * SE - KJ * SE * CO, SE * SE + KJ * CO * CO]];
const gi = u => AG.map((a, i) => BG[i] - a[0] * u[0] - a[1] * u[1]);
const phi = (u, mu) => { const g = gi(u); return g.some(v => v <= 0) ? Infinity : Jv(u) - mu * g.reduce((t, v) => t + Math.log(v), 0); };
const newton = (u, mu) => {                                         // dirección de Newton de φ_μ en u
    const g = gi(u), gr = gradJ(u), H = HJ.map(r => r.slice());
    AG.forEach((a, i) => {
        gr[0] += mu * a[0] / g[i]; gr[1] += mu * a[1] / g[i];
        const w = mu / g[i] ** 2;
        H[0][0] += w * a[0] * a[0]; H[0][1] += w * a[0] * a[1]; H[1][0] += w * a[1] * a[0]; H[1][1] += w * a[1] * a[1];
    });
    const det = H[0][0] * H[1][1] - H[0][1] * H[1][0];
    return [-(H[1][1] * gr[0] - H[0][1] * gr[1]) / det, -(-H[1][0] * gr[0] + H[0][0] * gr[1]) / det];
};
const alBorde = (u, d) => Math.min(...AG.map((a, i) => { const ad = a[0] * d[0] + a[1] * d[1]; return ad > 1e-12 ? (BG[i] - a[0] * u[0] - a[1] * u[1]) / ad : Infinity; }));
const CENTRO = (() => { let u = [0.5, 0.4]; for (let k = 0; k < 40; k++) { const d = newton(u, MU_B); u = [u[0] + Math.min(1, 0.9 * alBorde(u, d)) * d[0], u[1] + Math.min(1, 0.9 * alBorde(u, d)) * d[1]]; } return u; })();
const PASO_B = (() => {
    const d = newton(UK, MU_B), g = gradJ(UK), f0 = phi(UK, MU_B);
    AG.forEach((a, i) => { const gi_ = BG[i] - a[0] * UK[0] - a[1] * UK[1]; g[0] += MU_B * a[0] / gi_; g[1] += MU_B * a[1] / gi_; });
    let t = 1;
    while (phi([UK[0] + t * d[0], UK[1] + t * d[1]], MU_B) > f0 + 1e-4 * t * (g[0] * d[0] + g[1] * d[1])) t /= 2;
    return [UK[0] + t * d[0], UK[1] + t * d[1]];
})();
const P0 = phi(CENTRO, MU_B);
const NIVELES_B = [0.05, 0.15, 0.35, 0.7].map(c => Array.from({ length: 144 }, (_, k) => {
    const a = 2 * Math.PI * k / 144, d = [Math.cos(a), Math.sin(a)];
    let lo = 0, hi = alBorde(CENTRO, d) * (1 - 1e-9);
    for (let it = 0; it < 50; it++) { const r = (lo + hi) / 2; if (phi([CENTRO[0] + r * d[0], CENTRO[1] + r * d[1]], MU_B) < P0 + c) lo = r; else hi = r; }
    return [CENTRO[0] + lo * d[0], CENTRO[1] + lo * d[1]];
}));
const CAMINO = [...TC2D.camino_central.map(c => c.x), TC2D.optimo.x];

// Esquema 2D (el de la lámina siguiente): conjunto, curvas de nivel, paso de descenso, recorte y proyección.
function Esquema({ fase, l, pub }) {
    const fs = pub ? 24 : 21;
    const t0 = fase === 0 ? suave(clamp(l / 1.2)) : 1;
    const tP = fase === 1 ? suave(clamp(l / 1.0)) : fase > 1 ? 1 : 0;                 // paso u_k → ũ
    const tR = fase === 1 ? suave(clamp((l - 1.1) / 0.7)) : fase > 1 ? 1 : 0;        // recortar
    const tQ = fase === 2 ? suave(clamp(l / 1.0)) : 0;                               // proyectar
    const tB = fase === BARRERA ? suave(clamp(l / 1.0)) : 0;                         // barrera: niveles y paso
    const tC = fase === BARRERA ? suave(clamp((l - 1.0) / 1.2)) : 0;                 // camino central
    const P = q => [sx(q[0]), sy(q[1])];
    const flecha = (a, b, t, color, id, ancho = 3) => {
        const [x1, y1] = P(a), [x2, y2] = P(b);
        return <line x1={x1} y1={y1} x2={x1 + t * (x2 - x1)} y2={y1 + t * (y2 - y1)} stroke={color} strokeWidth={ancho}
                     markerEnd={t > 0.15 ? `url(#${id})` : undefined} />;
    };
    const n = [Math.SQRT1_2, Math.SQRT1_2], d = [Math.SQRT1_2, -Math.SQRT1_2], r = 0.03;
    const et = { fontFamily: 'var(--a3-sans)', fontSize: fs, ...halo };
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: 470 }}>
            <defs>
                {[['rp-g', GRIS], ['rp-v', VALIDO], ['rp-p', PLUMA]].map(([id, c]) => (
                    <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M0,0 L10,5 L0,10 z" fill={c} />
                    </marker>
                ))}
                <pattern id="rp-rayas" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="12" stroke={GRIS} strokeOpacity="0.35" strokeWidth="2" />
                </pattern>
                <clipPath id="rp-marco"><path d={camino(MARCO)} /></clipPath>
            </defs>
            <path d={camino(MARCO) + ' ' + camino(TC2D.poligono)} fillRule="evenodd" fill="url(#rp-rayas)" opacity={t0} />
            <path d={camino(TC2D.poligono)} fill={AGUA} fillOpacity={0.09 * t0} />
            <g clipPath="url(#rp-marco)" opacity={t0}>
                {NIVELES.map(c => (
                    <ellipse key={c} cx={sx(MIN[0])} cy={sy(MIN[1])} rx={Math.sqrt(2 * c) * S} ry={Math.sqrt(2 * c / KJ) * S}
                             transform={`rotate(${-TH} ${sx(MIN[0])} ${sy(MIN[1])})`} fill="none" stroke={GRIS} strokeWidth="1.3"
                             strokeOpacity="0.5" strokeDasharray="5 4" />
                ))}
            </g>
            {LADOS.map(([a, b, tipo], k) => {
                const [x1, y1] = P(TC2D.poligono[a]), [x2, y2] = P(TC2D.poligono[b]);
                return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={tipo === 'acoplada' ? RIEGO : AGUA}
                             strokeWidth={tipo === 'acoplada' ? 3.4 : 2.4} strokeLinecap="round" opacity={t0} />;
            })}
            <g style={et} opacity={t0}>
                <text x={sx(0.93)} y={sy(0.42)} transform={`rotate(45 ${sx(0.93)} ${sy(0.42)})`} textAnchor="middle" style={{ fill: RIEGO }}>u₁ + u₂ ≤ 1.25</text>
                <text x={sx(0.17)} y={sy(0.8)} transform={`rotate(-31 ${sx(0.17)} ${sy(0.8)})`} textAnchor="middle" style={{ fill: RIEGO }}>−0.6 u₁ + u₂ ≤ 0.62</text>
                <text x={sx(0.5)} y={sy(-0.045)} textAnchor="middle" style={{ fill: AGUA }}>cotas 0 ≤ u₁, u₂ ≤ 1</text>
                <text x={sx(0.2)} y={sy(0.45)} textAnchor="middle" style={{ fill: AGUA, fontSize: fs + 8, fontStyle: 'italic' }}>U<tspan dy="7" fontSize={fs - 2}>ad</tspan></text>
                <path d={`M${sx(MIN[0]) - 8},${sy(MIN[1]) - 8} l16,16 m0,-16 l-16,16`} stroke={GRIS} strokeWidth="2.6" />
                <text x={sx(MIN[0]) + 14} y={sy(MIN[1]) + 26} style={{ fill: GRIS, fontSize: fs - 2 }}>mínimo de Ĵ</text>
            </g>
            {/* u_k y el paso de descenso */}
            <circle cx={sx(UK[0])} cy={sy(UK[1])} r="7" fill="var(--sl-text)" opacity={t0} />
            <text x={sx(UK[0]) + 12} y={sy(UK[1]) + 26} style={{ ...et, fill: 'var(--sl-text)' }} opacity={t0}>u<tspan dy="6" fontSize={fs - 5}>k</tspan></text>
            <g opacity={fase === BARRERA ? 0.3 : 1}>
            {tP > 0 && flecha(UK, UT, tP, GRIS, 'rp-g')}
            {tP > 0.8 && (
                <g style={et}>
                    <text x={sx(0.86) + 10} y={sy(0.62)} style={{ fill: GRIS }}>−ρ∇Ĵ(u<tspan dy="5" fontSize={fs - 6}>k</tspan><tspan dy="-5">)</tspan></text>
                    <circle cx={sx(UT[0])} cy={sy(UT[1])} r="7" fill={PLUMA} stroke="var(--sl-bg)" strokeWidth="1.5" />
                    <text x={sx(UT[0]) + (fase === BARRERA ? -12 : 12)} y={sy(UT[1]) + 8} textAnchor={fase === BARRERA ? 'end' : 'start'} style={{ fill: PLUMA }}>{fase === BARRERA ? 'ũ: paso sin barrera, fuera' : 'ũ'}</text>
                </g>
            )}
            </g>
            {/* recortar a las cotas: queda fuera del lado acoplado */}
            {tR > 0 && fase < BARRERA && (
                <g opacity={fase === 2 ? 0.55 : 1}>
                    {flecha(UT, RECORTE, tR, PLUMA, 'rp-p', 2.6)}
                    <circle cx={sx(RECORTE[0])} cy={sy(RECORTE[1])} r="7" fill="none" stroke={PLUMA} strokeWidth="2.6" opacity={tR} />
                    <text x={sx(RECORTE[0]) - 14} y={sy(RECORTE[1]) + 34} textAnchor="end" style={{ ...et, fill: PLUMA }} opacity={tR}>✗ recortar: (1, 1), fuera</text>
                </g>
            )}
            {/* proyectar: pie de la perpendicular al lado activo */}
            {tQ > 0 && (
                <g>
                    {flecha(UT, PROY, tQ, VALIDO, 'rp-v')}
                    <polyline points={[[PROY[0] + r * n[0], PROY[1] + r * n[1]], [PROY[0] + r * (n[0] + d[0]), PROY[1] + r * (n[1] + d[1])],
                                       [PROY[0] + r * d[0], PROY[1] + r * d[1]]].map(q => P(q).join(',')).join(' ')}
                              fill="none" stroke={VALIDO} strokeWidth="1.6" opacity={tQ} />
                    <circle cx={sx(PROY[0])} cy={sy(PROY[1])} r="7.5" fill={VALIDO} opacity={tQ} />
                    <text x={sx(PROY[0]) - 16} y={sy(PROY[1]) + 34} textAnchor="end" style={{ ...et, fill: VALIDO }} opacity={tQ}>✓ P(ũ): mueve u₁ y u₂</text>
                </g>
            )}
            {/* barrera: curvas de nivel de Ĵ − μ Σ log s_i (μ = 0.1), paso que queda dentro y camino central hasta el óptimo */}
            {tB > 0 && (
                <g>
                    {NIVELES_B.map((pts, k) => (
                        <path key={k} d={camino(pts)} fill="none" stroke={AGUA} strokeWidth={2.2 - 0.35 * k} strokeOpacity={tB * (0.95 - 0.17 * k)} />
                    ))}
                    <path d={`M${sx(CENTRO[0])},${sy(CENTRO[1]) - 10} l9,10 l-9,10 l-9,-10 z`} fill={AGUA} opacity={tB} />
                    <text x={sx(CENTRO[0]) - 14} y={sy(CENTRO[1]) + 8} textAnchor="end" style={{ ...et, fill: AGUA }} opacity={tB}>◇ mínimo con barrera</text>
                    {flecha(UK, PASO_B, tB, VALIDO, 'rp-v')}
                    <circle cx={sx(PASO_B[0])} cy={sy(PASO_B[1])} r="7.5" fill={VALIDO} opacity={tB} />
                    <text x={sx(UK[0]) + 10} y={sy(UK[1]) + 58} textAnchor="middle" style={{ ...et, fill: VALIDO }} opacity={tB}>paso con barrera: dentro</text>
                </g>
            )}
            {tC > 0 && (
                <g opacity={tC}>
                    <polyline points={CAMINO.map(q => P(q).join(',')).join(' ')} fill="none" stroke={AGUA} strokeWidth="2.6" strokeDasharray="7 5" />
                    <circle cx={sx(TC2D.optimo.x[0])} cy={sy(TC2D.optimo.x[1])} r="8" fill={VALIDO} stroke="var(--sl-bg)" strokeWidth="2" />
                    <text x={sx(TC2D.optimo.x[0]) + 14} y={sy(TC2D.optimo.x[1]) - 14} style={{ ...et, fill: VALIDO }}>● óptimo (μ → 0)</text>
                </g>
            )}
            <text x={W - 8} y={H - 6} textAnchor="end" style={{ fontFamily: 'var(--a3-sans)', fontSize: fs - 4, fill: 'var(--sl-muted)' }}>
                esquema 2D de la lámina siguiente
            </text>
        </svg>
    );
}

export default function A3R11({ theme = 'dark', entrada = 1 }) {
    const { fase, l, ir } = useFases(FASES.map(x => x.dur), entrada < 0);
    const saltar = k => ir(k, reducida());
    const pub = usePublica();
    const gris = theme === 'dark' ? '#95A7B6' : '#6E7F8D';     // gris de los rótulos dentro de KaTeX (no acepta variables CSS)
    const F = FASES[fase];
    return (
        <SlideLayout title="Restricciones: proyectar o no salir" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 2px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-accent)', fontWeight: 600 }}>
                {fase + 1} · {F.n}
            </p>
            {/* la ecuación de la fase, arriba y a todo el ancho */}
            <div style={{ '--a3-fs-ec-compacta': pub ? (fase === 0 ? '24px' : '27px') : '23px', minHeight: pub ? 140 : 130 }}>
                <Eq math={F.eq(gris)} id={F.id} compacta />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 30, alignItems: 'start' }}>
                <div>
                    {fase === BARRERA && (
                        <p style={{ ...eti, margin: '0 0 8px' }}>
                            <InlineMath math="\mathbf c(u)\ge0" />: todas las desigualdades de <InlineMath math="\mathcal U_{ad}" />
                            <span className="a3-completa"> (cotas, tanque y ciclo)</span>; <InlineMath math="s_i" />: holgura
                        </p>
                    )}
                    <p style={{ margin: 0, fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.42 }}>{pub ? F.p : F.d}</p>
                </div>
                <div onClick={() => saltar(fase + 1 < FASES.length ? fase + 1 : 0)} title="clic: siguiente fase" style={{ cursor: 'pointer' }}>
                    <Esquema fase={fase} l={l} pub={pub} />
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${FASES.length}, 1fr)`, gap: 12, marginTop: 'auto', paddingTop: 10 }}>
                {FASES.map((x, k) => (
                    <button key={x.n} onClick={() => saltar(k)} title={`ir a: ${x.n}`}
                            style={{ all: 'unset', cursor: 'pointer', fontFamily: 'var(--a3-sans)', fontSize: pub ? 17 : 15, lineHeight: 1.2,
                                     whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                     color: k === fase ? 'var(--sl-accent)' : 'var(--sl-muted)', fontWeight: k === fase ? 600 : 400 }}>
                        <span style={{ display: 'block', height: 3, background: 'var(--a3-filete, #C9D3DB)', marginBottom: 5 }}>
                            <span style={{ display: 'block', height: 3, width: `${k < fase ? 100 : k > fase ? 0 : 100 * l / x.dur}%`, background: 'var(--sl-accent)' }} />
                        </span>
                        {k + 1} {x.n}
                    </button>
                ))}
            </div>
            <Notas titulo="Proyección, restricciones acopladas y barrera">
                <h4>1. Qué es proyectar y qué son ũ y u</h4>
                <p><InlineMath math="P_{\mathcal U_{ad}}(\tilde u)=\arg\min_{u\in\mathcal U_{ad}}\tfrac12\|u-\tilde u\|^2" />: el punto
                    admisible más cercano a <InlineMath math="\tilde u" />. Los dos son vectores de <InlineMath math="\mathbb R^{73}" />{' '}
                    (72 caudales y la profundidad): <InlineMath math="\tilde u" /> es el dato, por ejemplo el paso de descenso{' '}
                    <InlineMath math="u_k-\rho_k\nabla\hat J(u_k)" />, que puede estar fuera de <InlineMath math="\mathcal U_{ad}" />;{' '}
                    <InlineMath math="u" /> es la incógnita del problema de proyección. No son espacios funcionales: en el problema ya
                    discretizado el control es un vector. (Antes se escribían <InlineMath math="\mathbf v" /> y <InlineMath math="\mathbf w" />;
                    se cambiaron porque se confundían con la fuente <InlineMath math="W_+" />, el factor <InlineMath math="V_s" /> del tanque y el
                    núcleo <InlineMath math="w" /> de la tesis.) El gradiente proyectado avanza con{' '}
                    <InlineMath math="u_{k+1}=P_{\mathcal U_{ad}}(u_k-\rho_k\nabla\hat J(u_k))" /> <Cita k="manzoni2021optimal" p="§ 6.4" />.
                    Sirve si proyectar es barato y exacto.</p>
                <h4>2. Solo cotas: proyectar es recortar</h4>
                <p>Si <InlineMath math="\mathcal U_{ad}" /> es una caja, <InlineMath math="\tfrac12\sum_n(Q_n-\tilde Q_n)^2+\tfrac12(z_p-\tilde z_p)^2" /> con{' '}
                    <InlineMath math="0\le Q_n\le\overline Q_n" />, <InlineMath math="z_{\min}\le z_p\le z_{\max}" /> se separa en 73 problemas de una
                    variable. En cada uno, la parábola <InlineMath math="\tfrac12(Q-\tilde Q_n)^2" /> tiene su mínimo en{' '}
                    <InlineMath math="\tilde Q_n" />; si cae fuera de <InlineMath math="[0,\overline Q_n]" />, el mínimo restringido está en el
                    extremo más cercano. Eso es <InlineMath math="\min\{\overline Q_n,\max\{0,\tilde Q_n\}\}" />: el <InlineMath math="\max" /> resuelve
                    la cota inferior y el <InlineMath math="\min" /> la superior. Cuesta 73 comparaciones. <InlineMath math="\overline Q_n=Q_{\max}a(\tau_n)" />{' '}
                    es la disponibilidad horaria de la bomba (lámina del conjunto admisible).</p>
                <h4>3. Con el tanque: un problema cuadrático</h4>
                <BlockMath math={String.raw`\min_{u\in\mathbb R^{73}}\tfrac12\|u-\tilde u\|^2\ \ \text{s.a.}\ \ \begin{cases}0\le Q_n\le\overline Q_n,\ z_{\min}\le z_p\le z_{\max} & 146\\ 0\le S_n(u)\le S_{\max},\ n=1,\dots,72 & 144\\ \textstyle\sum_{k=n}^{n+N_w-1}Q_k\le f_dQ_{\max}N_w,\ n=1,\dots,70 & 70\end{cases}`} />
                <p>Es estrictamente convexo con restricciones lineales: tiene solución única, pero sin fórmula cerrada; se resuelve
                    iterativamente (conjunto activo / SQP). Cuentas: 73 variables con dos cotas cada una (146); dos desigualdades por paso
                    del tanque (144); una por ventana del ciclo (70 ventanas de <InlineMath math="N_w=3" /> pasos: 72 − 3 + 1). El código
                    pasa el ciclo con la cota inferior <InlineMath math="0" />, redundante con <InlineMath math="Q_n\ge0" />, y trust-constr
                    la cuenta: por eso ve 146 + 144 + 140 = 430 desigualdades.</p>
                <h4>4. Qué impone cada restricción y de dónde salen las 144</h4>
                <p>El balance del tanque por paso es <InlineMath math="S_n=S_{n-1}+V_s\Delta t\,Q_n-d_n" />, es decir</p>
                <BlockMath math={String.raw`S_n(u)=S_0+V_s\Delta t\sum_{k\le n}Q_k-\sum_{k\le n}d_k,\qquad \mathbf S=S_0\mathbf 1+V_s\Delta t\,L\mathbf Q-L\mathbf d`} />
                <p>con <InlineMath math="L" /> triangular inferior de unos (<code>supply_constraint</code>). Cada uno de los 72 pasos da dos
                    desigualdades: <InlineMath math="S_n\ge0" /> (el tanque no se vacía: lo bombeado más lo almacenado cubre la demanda) y{' '}
                    <InlineMath math="S_n\le S_{\max}" /> (no se desborda). El ciclo (<code>pump_duty_constraint</code>) limita lo bombeado en
                    cada ventana de 24 h a la fracción <InlineMath math="f_d=T_{\rm on}/(T_{\rm on}+T_{\rm off})=20/24" /> del máximo. Las cotas
                    de <InlineMath math="z_p" /> mantienen el pozo dentro del acuífero.</p>
                <h4>5. Por qué están acopladas</h4>
                <p>La fila <InlineMath math="n" /> del tanque contiene <InlineMath math="Q_1,\dots,Q_n" />: cambiar un caudal{' '}
                    <InlineMath math="Q_k" /> mueve el nivel en todos los pasos siguientes, y cada ventana del ciclo mezcla tres caudales.
                    Recortar una componente puede violar una restricción treinta pasos después, así que la proyección tiene que mover
                    varios caudales a la vez; ya no se separa por componentes. En el esquema de la lámina (el de la siguiente): desde{' '}
                    <InlineMath math={`u_k=(${UK.join(',\\,')})`} />, el paso con <InlineMath math={`\\rho=${RHO}`} /> llega a{' '}
                    <InlineMath math={`\\tilde u=(${f2(UT[0])},\\,${f2(UT[1])})`} />; recortar da <InlineMath math="(1,\,1)" />, con{' '}
                    <InlineMath math="u_1+u_2=2>1.25" />; la proyección exacta es <InlineMath math={`(${f2(PROY[0])},\\,${f2(PROY[1])})`} />, el pie de la
                    perpendicular al lado <InlineMath math="u_1+u_2=1.25" />, con <InlineMath math={`\\tilde u-P(\\tilde u)=${f2(EXCESO)}\\,(1,1)`} />:
                    multiplicador ≥ 0 y única restricción activa, así que cumple las KKT de la proyección.</p>
                <h4>6. Las dos formulaciones</h4>
                <p><b>Gradiente (conjugado) proyectado:</b> necesita <InlineMath math="P_{\mathcal U_{ad}}" /> en cada paso, es decir, un problema
                    cuadrático con 360 restricciones por iteración, resuelto con precisión suficiente para no salir del conjunto; además,
                    proyectar una dirección conjugada rompe la conjugación. <b>Punto interior (trust-constr):</b> no proyecta; las
                    restricciones entran en cada subproblema mediante holguras y la barrera.</p>
                <p><b>Cuánto cuesta proyectar.</b> La proyección que se usa para χ (SLSQP, 73 variables, las 360 desigualdades) tardó de 0.01 a
                    12 s, 2.1 s de media, en las iteraciones de la serie 33. Es poco frente a una resolución de EDP (≈ 10 min con varias corridas a
                    la vez), pero es iterativa e inexacta: un gradiente proyectado la necesitaría en cada punto de prueba de la búsqueda lineal y con la
                    precisión suficiente para no salir del conjunto, y pierde la conjugación cada vez que cambian las restricciones activas.</p>
                <h4>7. La barrera logarítmica: holgura y μ</h4>
                <p>Con <InlineMath math="\mathbf c(u)\ge0" /> todas las desigualdades, se introduce <InlineMath math="\mathbf s=\mathbf c(u)" />,{' '}
                    <InlineMath math="\mathbf s>0" />, y se minimiza <InlineMath math="\hat J(u)-\mu\sum_i\log s_i" />. <b>La holgura</b>{' '}
                    <InlineMath math="s_i" /> es el margen de seguridad: cuánto falta para que la restricción <InlineMath math="i" /> se
                    active, en sus propias unidades (caudal, volumen del tanque, metros). <b><InlineMath math="\mu" /></b> no es un margen: es
                    el peso de la barrera (0.1 al inicio, o el que fija <code>opt_barrera0</code> al reanudar), y baja a{' '}
                    <InlineMath math="\mu/5" /> cada vez que se resuelve un subproblema. <b>Por qué el logaritmo:</b>{' '}
                    <InlineMath math="-\log s\to+\infty" /> cuando <InlineMath math="s\to0^+" />, así que la barrera es una pared en el borde; es
                    suave y convexa, y su derivada <InlineMath math="-\mu/s_i" /> da en la optimalidad del subproblema las KKT perturbadas{' '}
                    <InlineMath math="\lambda_is_i=\mu" /> <Cita k="Nocedal2006" p="cap. 19" />. Lejos del borde <InlineMath math="-\mu\log s_i" /> es
                    casi plana y manda <InlineMath math="\hat J" />; cerca del borde crece y frena el paso. Con{' '}
                    <InlineMath math="\mu\to0" /> se recupera <InlineMath math="\lambda_is_i=0" />: el mínimo de cada subproblema recorre el
                    camino central hasta el óptimo con restricciones (lámina siguiente). Al final los pasos son cortos y la cola es lenta;
                    por eso χ se estanca cerca de 3·10⁻³ antes de bajar.</p>
                <h4>8. Cómo no salir del conjunto (SciPy 1.17.1)</h4>
                <ul>
                    <li><b>Fracción a la frontera.</b> El paso de las holguras, medido en relación con cada holgura, tiene cota inferior{' '}
                        <InlineMath math="-\tau" /> con <InlineMath math="\tau=0.995" /> (<code>tr_interior_point.py</code>, líneas 301 y
                        329–330; Byrd, Hribar y Nocedal 1999, ec. 3.18): <InlineMath math="s_i^{+}\ge0.005\,s_i>0" />.</li>
                    <li><b>keep_feasible.</b> En las restricciones marcadas, la holgura del punto de prueba se toma igual a{' '}
                        <InlineMath math="c_i(u)" /> y, si es ≤ 0, su logaritmo es <InlineMath math="-\infty" /> y la barrera{' '}
                        <InlineMath math="+\infty" /> (<code>tr_interior_point.py</code>, 106–109; Nocedal y Wright, p. 576). La razón entre
                        la reducción real y la predicha es <InlineMath math="-\infty" />, menor que <InlineMath math="10^{-8}" />: el paso se
                        rechaza y el radio se reduce (<code>equality_constrained_sqp.py</code>, 52, 168, 199–211 y 229). Sin{' '}
                        <code>keep_feasible</code> la holgura es una variable independiente y un iterado intermedio podía violar el tanque.</li>
                    <li><b>Barrera.</b> Tras cada subproblema, <InlineMath math="\mu\leftarrow0.2\,\mu" /> y el radio pasa a{' '}
                        <InlineMath math="\max(\Delta_0,5\Delta)" /> (<code>tr_interior_point.py</code>, 304, 307 y 345–351).</li>
                </ul>
                <h4>9. En el código</h4>
                <p><code>scipy.optimize.minimize(method="trust-constr")</code> con <code>Bounds</code> (caudales y <InlineMath math="z_p" />) y dos{' '}
                    <code>LinearConstraint</code>: el tanque (<code>supply_constraint</code>: <InlineMath math="A=V_s\Delta t\,L" />, cotas{' '}
                    <InlineMath math="-\mathbf b" /> y <InlineMath math="S_{\max}-\mathbf b" />, <InlineMath math="\mathbf b=S_0-L\mathbf d" />) y el ciclo de la bomba
                    (<code>pump_duty_constraint</code>), en variables escaladas <InlineMath math="\xi=x/s" /> (<code>fenicsx/adjoint.py</code>,{' '}
                    <code>optimize_fenicsx</code>), todas con <code>keep_feasible</code> cuando <code>opt_factible</code>. La proyección aparece
                    solo en el <i>callback</i> de cada iteración: <code>proyectar</code> (SLSQP sobre el mismo poliedro) da{' '}
                    <InlineMath math="P_{\mathcal U_{ad}}(\xi-\nabla\hat J)" /> para χ, y <code>residuo_proyeccion</code> la certifica con el
                    residuo KKT de la proyección (NNLS).</p>
            </Notas>
        </SlideLayout>
    );
}

A3R11.ecuaciones = ['barrera'];

const eti = { margin: 0, fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-muted)', lineHeight: 1.4 };
