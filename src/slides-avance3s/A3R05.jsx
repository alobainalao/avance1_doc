import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq, RefEc } from '../slides-avance3/ui.jsx';
import { useFases, reducida, suave } from '../slides-avance3/anim.js';
import { usePublica, Notas } from '../slides-avance3/version.jsx';
import { INFO } from './mallaConosEje.js';

// Del modelo continuo al sistema de cada paso (versión simplificada). Revisión del 29-nov-2026 (3.ª, pedido del usuario): tres
// fases, una por sistema que se resuelve en el paso n → n+1, cada una con su ecuación, la composición de la matriz y del lado
// derecho, y su dibujo: (1) flujo, h; (2) transporte de C_m, ya reducido (las inmóviles eliminadas por complemento de
// Schur); (3) C_im,r, punto a punto. El sistema por bloques y la reducción pasan a las notas.
// Fuentes: codigo/fenicsx/forward.py — _flow_forms (S_s (h − h_n)/Δt + Q δ_p, K = K_z diag(α², 1), flujo prescrito en Γ_in),
// salida libre en Γ_out como Dirichlet con h_Γ de fenicsx/salida_libre.py, A1 factorizada una vez; _variational_form_h_C
// (R φ (C − C_n)/Δt, D = molecular + mecánica con a_l, a_t y u^{n+1}, advección, −S_s ∂ₜh C, 2Rω_Σ φ C y 2R φ Σ ω_r C_im,r;
// λ_d = 0 en MRMT); _mrmt_block_step (C_im ← 2κ_r C + (1 − 2κ_r) C_im, κ_r = Δt ω_r/η_r). Comprobado: con a_r = D_eff,r/L²,
// a_r/(η_rR/Δt + a_r/2) = 2κ_r y (η_rR/Δt − a_r/2)/(η_rR/Δt + a_r/2) = 1 − 2κ_r. Tesis: ChaptersR/CapII_MRMT.tex, sec:II_schur.
// Configuración nitrato_vscale_malla_eje_g1_prom_h2: h y C_m en P2 (grados de libertad = vértices + aristas = 2V + F − 1).
const miles = (n) => n.toLocaleString('en-US').replace(/,/g, ' ');   // espacio que no corta la cifra
const NP2 = 2 * INFO.n_dominio + INFO.n_triangulos - 1;
const M = (t) => <InlineMath math={t} />;
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', GRIS = 'var(--a3-estrato)', VALIDO = 'var(--a3-valido)', TEXTO = 'var(--sl-text)';

// Coeficientes del intercambio de la configuración (Deff, beta = η_r, L, R, dt): ω_r como alpha_r de config/parameters.py
const PAR = { Deff: [1e-9, 5e-10, 1e-10], eta: [0.15, 0.1, 0.05], L: 0.01, R: 1, dt: 36000 };
const OMEGA = PAR.Deff.map((D, r) => PAR.eta[r] * D / (2 * PAR.eta[r] * PAR.R * PAR.L ** 2 + PAR.dt * D));
const KAPPA = OMEGA.map((w, r) => PAR.dt * w / PAR.eta[r]);           // 0.545, 0.474, 0.265
const f2 = (v) => v.toFixed(2).replace('-', '−');

const eqH = String.raw`\Big(\frac{1}{\Delta t}M_S+K_h\Big)\,\mathbf h^{n+1}=\frac{1}{\Delta t}M_S\,\mathbf h^{n}-Q_n\,\mathbf g(z_p)+\mathbf b_{\rm in}`;
const eqC = String.raw`\begin{aligned}
&A\,\mathbf c^{n+1}=\mathbf b^{\,n}\\[2pt]
&A=\Big(\frac{R}{\Delta t}+2R\,\omega_\Sigma\Big)M_\phi+K_D^{n+1}+A_{\mathbf u}^{n+1}-S^{n+1},\qquad
\mathbf b^{\,n}=\frac{R}{\Delta t}M_\phi\,\mathbf c^{n}+2R\,M_\phi\sum_{r=1}^{3}\omega_r\,\mathbf c^{n}_{{\rm im},r}+\mathbf b_W^{n+1}
\end{aligned}`;
const eqIm = String.raw`\Big(\frac{\eta_rR}{\Delta t}+\frac{a_r}{2}\Big)I\;\mathbf c^{n+1}_{{\rm im},r}=a_r\,\mathbf c^{n+1}+\Big(\frac{\eta_rR}{\Delta t}-\frac{a_r}{2}\Big)\mathbf c^{n}_{{\rm im},r}
\;\Longrightarrow\;\mathbf c^{n+1}_{{\rm im},r}=2\kappa_r\,\mathbf c^{n+1}+(1-2\kappa_r)\,\mathbf c^{n}_{{\rm im},r}`;

// Composición de cada sistema: [muestra, fórmula, explicación, elemento del dibujo que la representa]
const FASES = [
    { n: 'Flujo: carga h', eq: eqH, id: 'sist-flujo', orden: ['A', 'dir', 'x', 'v0', 'v1', 'v2'],
      p: <>Primero el flujo. La matriz no depende de {M('\\mathbf h')} ni de los controles: se factoriza una sola vez.</>,
      d: <>Primero el flujo: Euler implícito ({M('\\Delta t=10')} h), {M('h')} en P2, {miles(NP2)} incógnitas. La matriz no depende de{' '}
          {M('\\mathbf h')} ni de los controles: se ensambla y se factoriza (LU) una vez por simulación; en cada paso cambia solo el lado derecho.</>,
      mat: [
          ['malla', String.raw`M_S=[(S_s\,N_j,N_i)]`, <>almacenamiento; {M('S_s=\\phi')} provisional</>, 'A'],
          ['malla', String.raw`K_h=[(\mathbf K\nabla N_j,\nabla N_i)]`, <>conductividad anisótropa, {M('\\mathbf K=K_z\\,{\\rm diag}(\\alpha^2,1)')}</>, 'A'],
          ['dir', String.raw`h^{n+1}_i=h^{n+1}_{\Gamma,i}`, <>filas de {M('\\Gamma_{\\rm out}')}: salida libre, {M('h_\\Gamma')} de su ecuación de borde</>, 'dir'],
      ],
      vec: [
          ['vec', String.raw`\tfrac{1}{\Delta t}M_S\,\mathbf h^{n}`, 'carga del paso anterior', 'v0'],
          ['pozo', String.raw`\mathbf g(z_p)=[(g_\varepsilon(\cdot\,;z_p),N_i)]`, <>pozo: no nulo solo junto al pozo; aquí entran {M('Q_n')} y {M('z_p')}</>, 'v1'],
          ['borde', String.raw`\mathbf b_{\rm in}=-[(f_{\rm in},N_i)_{\Gamma_{\rm in}}]`, <>flujo de entrada prescrito, solo en {M('\\Gamma_{\\rm in}')}</>, 'v2'],
      ],
      extra: <>Después: {M('\\mathbf u^{n+1}=-\\mathbf K\\nabla h^{n+1}')} y {M('\\partial_th\\approx(h^{n+1}-h^n)/\\Delta t')} pasan al transporte.</> },
    { n: 'C móvil, ya reducido', eq: eqC, id: 'sist-transporte', orden: ['A', 'x', 'v0', 'v1', 'v2'],
      p: <>Las inmóviles ya se eliminaron (complemento de Schur): {miles(NP2)} incógnitas en vez de {miles(4 * NP2)}.</>,
      d: <>Las tres inmóviles ya se eliminaron por complemento de Schur (notas): quedan {miles(NP2)} incógnitas en vez de {miles(4 * NP2)}, con el
          patrón de la malla. {M('A')} depende de {M('\\mathbf u^{n+1}')} y de {M('\\partial_th')}: se ensambla y se factoriza en cada paso.</>,
      mat: [
          ['malla', String.raw`\big(\tfrac{R}{\Delta t}+2R\,\omega_\Sigma\big)M_\phi`, <>masa con retardo {M('R')}; {M('2R\\omega_\\Sigma')}: intercambio</>, 'A'],
          ['denso', String.raw`K_D^{n+1}=[(\mathbf D(\mathbf u^{n+1})\nabla N_j,\nabla N_i)]`, 'dispersión molecular y mecánica', 'A'],
          ['denso', String.raw`A_{\mathbf u}^{n+1}=[(\mathbf u^{n+1}\!\cdot\nabla N_j,N_i)]`, 'advección (no simétrica)', 'A'],
          ['malla', String.raw`S^{n+1}=[(S_s\,\partial_th\,N_j,N_i)]`, <>almacenamiento, con {M('\\partial_th')} del flujo</>, 'A'],
      ],
      vec: [
          ['vec', String.raw`\tfrac{R}{\Delta t}M_\phi\,\mathbf c^{n}`, 'masa del paso anterior', 'v0'],
          ['vecIm', String.raw`2R\,M_\phi\textstyle\sum_r\omega_r\,\mathbf c^{n}_{{\rm im},r}`, 'lo que devuelven las inmóviles', 'v1'],
          ['fuente', String.raw`\mathbf b_W^{n+1}=[(W_+,N_i)]`, 'fuente del contaminante, solo junto a ella', 'v2'],
      ],
      extra: <>{M('M_\\phi=[(\\phi N_j,N_i)]')}, {M('\\omega_r=\\eta_rD_{{\\rm eff},r}/(2\\eta_rRL^2+\\Delta t\\,D_{{\\rm eff},r})')},{' '}
          {M('\\omega_\\Sigma=\\sum_r\\omega_r')}.</> },
    { n: 'C inmóvil, punto a punto', eq: eqIm, id: 'sist-inmovil', orden: ['c', 'r0', 'r1', 'r2'],
      p: <>Con {M('\\mathbf c^{n+1}')} resuelta, cada región inmóvil se recupera en cada grado de libertad: una división, sin sistema.</>,
      d: <>Con {M('\\mathbf c^{n+1}')} resuelta, cada región inmóvil se recupera en cada grado de libertad: la matriz es diagonal y resolver es
          dividir. Es la fila que se eliminó en la fase 2; aquí se usa al revés. 3 × {miles(NP2)} valores, sin sistema.</>,
      mat: [
          ['diag', String.raw`\big(\tfrac{\eta_rR}{\Delta t}+\tfrac{a_r}{2}\big)I`, 'diagonal: sin advección ni dispersión, cada punto va solo', 'c'],
      ],
      vec: [
          ['vecC', String.raw`a_r\,\mathbf c^{n+1}`, <>lo que entra desde la móvil recién resuelta; {M('a_r=D_{{\\rm eff},r}/L^2')}</>, 'c'],
          ['vecIm', String.raw`\big(\tfrac{\eta_rR}{\Delta t}-\tfrac{a_r}{2}\big)\mathbf c^{n}_{{\rm im},r}`, 'lo que la región ya tenía (trapecio)', 'r0'],
      ],
      extra: <>{M('\\kappa_r=\\Delta t\\,\\omega_r/\\eta_r')}: fracción de {M('C_m-C_{{\\rm im},r}')} que pasa en un paso. Sale de{' '}
          {M('\\eta_rR\\,\\partial_tC_{{\\rm im},r}=a_r(C_m-C_{{\\rm im},r})')} en cada punto.</> },
];
const T0 = 0.15, DT = 0.35, ENT = 0.3;                // entrada de los elementos del dibujo, uno tras otro
FASES.forEach(F => { F.dur = T0 + DT * F.orden.length + ENT; });
const FS_EC = ['27px', '24px', '25px'];               // tamaño de la ecuación de cada fase (versión de defensa)

// Rellenos del dibujo y de las muestras: «malla» = patrón de la malla (masa, rigidez), «denso» = con advección y dispersión
// (A), «diag» = múltiplo de la identidad, «dir» = filas de Dirichlet, vectores llenos o con pocos no nulos (pozo, borde, fuente).
function Patrones() {
    return (
        <defs>
            <pattern id="r05-denso" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke={PLUMA} strokeWidth="1.6" strokeOpacity="0.6" />
            </pattern>
            <pattern id="r05-malla" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke={AGUA} strokeWidth="1.2" strokeOpacity="0.5" />
            </pattern>
            <marker id="r05-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" fill={AGUA} />
            </marker>
        </defs>
    );
}
// vector de alto h: lleno (vec, vecIm, vecC) o con pocos no nulos (pozo, borde, fuente)
const BANDAS = { pozo: [[0.58, 0.07]], fuente: [[0.27, 0.08]], borde: [[0.04, 0.025], [0.15, 0.025], [0.42, 0.025], [0.73, 0.025], [0.9, 0.025]] };
const COLOR_BANDA = { pozo: TEXTO, fuente: PLUMA, borde: AGUA };
function Vector({ x, y, w, h, tipo, op = 1 }) {
    if (BANDAS[tipo]) return (
        <g opacity={op}>
            <rect x={x} y={y} width={w} height={h} fill="none" stroke={GRIS} />
            {BANDAS[tipo].map(([a, b], k) => <rect key={k} x={x} y={y + a * h} width={w} height={Math.max(2, b * h)} fill={COLOR_BANDA[tipo]} fillOpacity="0.85" />)}
        </g>
    );
    const c = tipo === 'vecIm' ? AGUA : tipo === 'vecC' ? PLUMA : GRIS;
    return <rect x={x} y={y} width={w} height={h} fill={c} fillOpacity={tipo === 'vec' ? 0.45 : 0.35} stroke={c} opacity={op} />;
}
const Muestra = ({ tipo }) => (
    <svg viewBox="0 0 34 24" style={{ width: 34, height: 24, flex: 'none' }}>
        <Patrones />
        {tipo === 'denso' && <rect x="1" y="1" width="32" height="22" fill="url(#r05-denso)" stroke={PLUMA} strokeWidth="1.4" />}
        {tipo === 'malla' && <rect x="1" y="1" width="32" height="22" fill="url(#r05-malla)" stroke={AGUA} strokeWidth="1.2" />}
        {tipo === 'diag' && <g><rect x="1" y="1" width="32" height="22" fill="none" stroke={AGUA} strokeWidth="1.2" /><line x1="1" y1="1" x2="33" y2="23" stroke={AGUA} strokeWidth="2.2" /></g>}
        {tipo === 'dir' && <g><rect x="1" y="1" width="32" height="22" fill="url(#r05-malla)" stroke={AGUA} strokeWidth="1.2" />
            <rect x="1" y="15" width="32" height="8" fill="var(--sl-bg)" stroke={AGUA} strokeWidth="1.2" /><line x1="25" y1="15" x2="33" y2="23" stroke={AGUA} strokeWidth="2" /></g>}
        {['vec', 'vecIm', 'vecC', 'pozo', 'borde', 'fuente'].includes(tipo) && <Vector x={11} y={1} w={12} h={22} tipo={tipo} />}
    </svg>
);
// rótulo con subíndice y superíndice dentro del SVG
const Sub = ({ b, s, sup }) => <><tspan>{b}</tspan>{s !== undefined && <tspan baselineShift="sub" fontSize="78%">{s}</tspan>}{sup && <tspan baselineShift="super" fontSize="78%">{sup}</tspan>}</>;
const clamp = (v) => Math.max(0, Math.min(1, v));

// Dibujo de cada fase: el sistema como matriz × incógnita = suma de vectores (los elementos entran en el orden de F.orden).
function Esquema({ fase, l, pub }) {
    const F = FASES[fase];
    const W = 600, H = 252, y0 = 6, s = 210, x0 = 8;
    const fs = pub ? 18 : 15;
    const ej = { fontFamily: 'var(--a3-sans)', fontSize: fs, fill: 'var(--sl-muted)' };
    const et = { ...ej, fill: TEXTO, paintOrder: 'stroke', stroke: 'var(--sl-bg)', strokeWidth: 4, strokeLinejoin: 'round' };
    const ent = k => suave(clamp((l - T0 - DT * F.orden.indexOf(k)) / ENT));
    const xx = x0 + s + 14, wv = 24, xeq = xx + wv + 18, xv0 = xeq + 18;
    const signos = fase === 0 ? [<>− Q<tspan baselineShift="sub" fontSize="78%">n</tspan></>, '+'] : ['+', '+'];
    const sep = fase === 0 ? [50, 36] : [60, 60];
    const xv1 = xv0 + wv + sep[0], xv2 = xv1 + wv + sep[1];
    const rot = fase === 0 ? ['paso n', 'pozo', <>Γ<tspan baselineShift="sub" fontSize="78%">in</tspan></>] : ['paso n', 'inmóviles', 'fuente'];
    const tipos = fase === 0 ? ['vec', 'pozo', 'borde'] : ['vec', 'vecIm', 'fuente'];
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: 330 }}>
            <Patrones />
            {fase < 2 && <>
                {/* matriz */}
                <g opacity={ent('A')}>
                    <rect x={x0} y={y0} width={s} height={s} fill={fase === 0 ? 'url(#r05-malla)' : 'url(#r05-denso)'} stroke={fase === 0 ? AGUA : PLUMA} strokeWidth="1.8" />
                    <text x={x0 + s / 2} y={y0 + s / 2 - 4} textAnchor="middle" style={{ ...et, fontWeight: 600, fontSize: fs * 1.1 }}>
                        {fase === 0 ? <><Sub b="M" s="S" />/Δt + <Sub b="K" s="h" /></> : 'A'}
                    </text>
                    <text x={x0} y={y0 + s + 24} style={{ ...ej, fill: fase === 0 ? VALIDO : PLUMA, fontWeight: 600 }}>
                        {fase === 0 ? 'LU una vez' : 'LU en cada paso'}
                    </text>
                </g>
                {/* filas de Dirichlet de Γ_out (solo el flujo) */}
                {fase === 0 && <g opacity={ent('dir')}>
                    <rect x={x0} y={y0 + s - 30} width={s} height={30} fill="var(--sl-bg)" stroke={AGUA} strokeWidth="1.6" />
                    <line x1={x0 + s - 30} y1={y0 + s - 30} x2={x0 + s} y2={y0 + s} stroke={AGUA} strokeWidth="2.4" />
                    <text x={x0 + 8} y={y0 + s - 9} style={{ ...ej, fill: TEXTO }}>Γ<tspan baselineShift="sub" fontSize="78%">out</tspan>: h = h<tspan baselineShift="sub" fontSize="78%">Γ</tspan></text>
                </g>}
                {/* incógnita */}
                <g opacity={ent('x')}>
                    <rect x={xx} y={y0} width={wv} height={s} fill={fase === 0 ? AGUA : PLUMA} fillOpacity="0.45" stroke={fase === 0 ? AGUA : PLUMA} />
                    <text x={xx + wv / 2} y={y0 + s + 22} textAnchor="middle" style={et}>{fase === 0 ? <Sub b="h" sup="n+1" /> : <Sub b="c" sup="n+1" />}</text>
                    <text x={xeq} y={y0 + s / 2 + 8} textAnchor="middle" style={{ ...ej, fontSize: 24, fill: TEXTO }}>=</text>
                </g>
                {/* lado derecho: suma de vectores */}
                {[xv0, xv1, xv2].map((xv, k) => (
                    <g key={k} opacity={ent(`v${k}`)}>
                        <Vector x={xv} y={y0} w={wv} h={s} tipo={tipos[k]} />
                        <text x={xv + wv / 2} y={y0 + s + 22} textAnchor="middle" style={ej}>{rot[k]}</text>
                        {k > 0 && <text x={xv - sep[k - 1] / 2} y={y0 + s / 2 + 7} textAnchor="middle" style={{ ...ej, fontSize: fs * 1.15, fill: TEXTO }}>{signos[k - 1]}</text>}
                    </g>
                ))}
            </>}
            {fase === 2 && <>
                {/* c^{n+1} resuelta → cada región: diagonal × c_im,r = combinación de c^{n+1} y c^n_im,r */}
                <g opacity={ent('c')}>
                    <rect x={x0} y={y0} width={wv} height={200} fill={PLUMA} fillOpacity="0.45" stroke={PLUMA} />
                    <text x={x0 + wv / 2} y={y0 + 224} textAnchor="middle" style={et}><Sub b="c" sup="n+1" /></text>
                </g>
                {[0, 1, 2].map(r => {
                    const y = y0 + r * 72, hr = 56;
                    return (
                        <g key={r} opacity={ent(`r${r}`)}>
                            <line x1={x0 + wv + 4} y1={y + hr / 2} x2={x0 + wv + 40} y2={y + hr / 2} stroke={AGUA} strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#r05-fl)" />
                            <rect x={x0 + wv + 46} y={y} width={hr} height={hr} fill="none" stroke={AGUA} strokeWidth="1.6" />
                            <line x1={x0 + wv + 46} y1={y} x2={x0 + wv + 46 + hr} y2={y + hr} stroke={AGUA} strokeWidth="2.4" />
                            <rect x={x0 + wv + 112} y={y} width={22} height={hr} fill={AGUA} fillOpacity="0.35" stroke={AGUA} />
                            <foreignObject x={x0 + wv + 142} y={y + 4} width={300} height={hr}>
                                <div style={{ fontSize: fs * 1.15, color: TEXTO, lineHeight: `${hr - 8}px`, whiteSpace: 'nowrap' }}>
                                    <InlineMath math={`=\\;${f2(2 * KAPPA[r])}\\,\\mathbf c^{n+1}${1 - 2 * KAPPA[r] < 0 ? '-' : '+'}${f2(Math.abs(1 - 2 * KAPPA[r]))}\\,\\mathbf c^{n}_{{\\rm im},${r + 1}}`} />
                                </div>
                            </foreignObject>
                            <text x={W - 4} y={y + hr / 2 + 6} textAnchor="end" style={ej}>región {r + 1}</text>
                        </g>
                    );
                })}
            </>}
        </svg>
    );
}

// El paso n → n+1 completo, a todo el ancho: flujo → velocidad → móvil → inmóviles, con la etapa de la fase resaltada.
const ETAPAS = [
    { m: String.raw`\mathbf h^{n+1}`, d: <>{miles(NP2)} incógnitas · LU una vez</>, f: 0 },
    { m: String.raw`\mathbf u^{n+1},\ \partial_th`, d: <>{M('\\mathbf u=-\\mathbf K\\nabla h')}, sin sistema</>, f: 0 },
    { m: String.raw`\mathbf c^{n+1}`, d: <>{miles(NP2)} incógnitas · LU por paso</>, f: 1 },
    { m: String.raw`\mathbf c^{n+1}_{{\rm im},r}`, d: <>3 × {miles(NP2)} divisiones</>, f: 2 },
];
function PasoCompleto({ fase, pub }) {
    return (
        <div style={{ marginTop: 'auto', paddingTop: 12 }}>
            <p style={{ margin: '0 0 4px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)' }}>Un paso n → n+1</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 28px 1fr 28px 1fr 28px 1fr', alignItems: 'stretch' }}>
                {ETAPAS.map((e, k) => {
                    const act = e.f === fase;
                    return (
                        <React.Fragment key={k}>
                            <div style={{ border: `${act ? 2 : 1}px solid ${act ? 'var(--sl-accent)' : 'var(--a3-filete, #C9D3DB)'}`, borderRadius: 6, padding: '4px 10px',
                                          background: act ? 'color-mix(in srgb, var(--sl-accent) 12%, transparent)' : 'transparent', textAlign: 'center' }}>
                                <div style={{ fontSize: pub ? 21 : 19, color: act ? TEXTO : 'var(--sl-muted)' }}><InlineMath math={e.m} /></div>
                                <div style={{ fontFamily: 'var(--a3-sans)', fontSize: pub ? 15 : 14, color: 'var(--sl-muted)', lineHeight: 1.25 }}>{e.d}</div>
                            </div>
                            {k < 3 && <div style={{ alignSelf: 'center', textAlign: 'center', color: 'var(--sl-muted)', fontSize: 20 }}>→</div>}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
}

// Composición del sistema de la fase: bloques de la matriz y términos del lado derecho, cada uno con su muestra del dibujo;
// la fila se resalta mientras su elemento entra en el dibujo.
function Composicion({ F, l, pub }) {
    const activo = g => !reducida() && l > T0 + DT * F.orden.indexOf(g) && l < T0 + DT * F.orden.indexOf(g) + ENT + 0.2;
    const cab = { margin: '2px 0 0', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-muted)', fontWeight: 600 };
    const fila = ([tipo, m, txt, g], k) => (
        <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '2px 6px', borderRadius: 4,
                              background: activo(g) ? 'color-mix(in srgb, var(--sl-accent) 12%, transparent)' : 'transparent', transition: 'background 0.3s' }}>
            <Muestra tipo={tipo} />
            <span style={{ minWidth: 0, lineHeight: 1.3 }}>
                <InlineMath math={m} />
                <span style={{ color: 'var(--sl-muted)', fontFamily: 'var(--a3-sans)', fontSize: '0.84em' }}> · {txt}</span>
            </span>
        </div>
    );
    return (
        <div style={{ display: 'grid', gap: 3, fontSize: pub ? 19 : 17, color: TEXTO }}>
            <p style={cab}>Matriz</p>
            {F.mat.map(fila)}
            <p style={cab}>Lado derecho</p>
            {F.vec.map(fila)}
            <p style={{ margin: '6px 0 0', fontSize: '0.86em', color: 'var(--sl-muted)', lineHeight: 1.35 }}>{F.extra}</p>
        </div>
    );
}

export default function A3R05({ theme = 'dark', entrada = 1 }) {
    const { fase, l, ir } = useFases(FASES.map(x => x.dur), entrada < 0);
    const saltar = k => ir(k, reducida());
    const pub = usePublica();
    const F = FASES[fase];
    return (
        <SlideLayout title="Del modelo continuo al sistema de cada paso" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 2px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-accent)', fontWeight: 600 }}>
                {fase + 1} · {F.n}
            </p>
            <div style={{ '--a3-fs-ec-compacta': pub ? FS_EC[fase] : '23px' }}><Eq math={F.eq} id={F.id} compacta /></div>
            <p style={{ margin: '2px 0 8px', fontSize: 'var(--a3-fs-cuerpo)', color: TEXTO, lineHeight: 1.38 }}>{pub ? F.p : F.d}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', gap: 24, alignItems: 'start' }}>
                <Composicion F={F} l={l} pub={pub} />
                <div onClick={() => saltar(fase + 1 < FASES.length ? fase + 1 : 0)} title="clic: siguiente fase" style={{ cursor: 'pointer' }}>
                    <Esquema fase={fase} l={l} pub={pub} />
                </div>
            </div>
            <PasoCompleto fase={fase} pub={pub} />
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${FASES.length}, 1fr)`, gap: 12, paddingTop: 12 }}>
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
            <Notas titulo="Discretización: de dónde sale cada sistema y qué se resuelve">
                <h4>0. De dónde salen las matrices (Galerkin, P2)</h4>
                <p>
                    Galerkin: se sustituye <InlineMath math="h\approx\sum_jh_j(t)N_j" />, <InlineMath math="C_m\approx\sum_jc_j(t)N_j" /> y se exige que el
                    residuo sea ortogonal a cada <InlineMath math="N_i" />. Cada operador del modelo se vuelve una matriz:{' '}
                    <InlineMath math="M_S=[(S_sN_j,N_i)]" /> y <InlineMath math="M_\phi=[(\phi N_j,N_i)]" /> (masas, consistentes),{' '}
                    <InlineMath math="K_h=[(\mathbf K\nabla N_j,\nabla N_i)]" /> y <InlineMath math="K_D=[(\mathbf D(\mathbf u)\nabla N_j,\nabla N_i)]" /> (rigidez),{' '}
                    <InlineMath math="A_{\mathbf u}=[(\mathbf u\cdot\nabla N_j,N_i)]" /> (advección, no simétrica),{' '}
                    <InlineMath math="S=[(S_s\partial_th\,N_j,N_i)]" /> (almacenamiento) y los vectores <InlineMath math="\mathbf g=[(g_\varepsilon,N_i)]" />,{' '}
                    <InlineMath math="\mathbf b_{\rm in}" /> y <InlineMath math="\mathbf b_W=[(W_+,N_i)]" />. El intercambio{' '}
                    <InlineMath math="\lambda_r(C_m-C_{{\rm im},r})" /> con <InlineMath math="\lambda_r=\phi D_{{\rm eff},r}/L^2" /> da{' '}
                    <InlineMath math="a_rM_\phi(\mathbf c-\mathbf c_{{\rm im},r})" />, <InlineMath math="a_r=D_{{\rm eff},r}/L^2" />; la ecuación inmóvil,
                    dividida entre <InlineMath math="\phi" />, es <InlineMath math="\eta_rR\,\partial_tC_{{\rm im},r}=a_r(C_m-C_{{\rm im},r})" /> en cada
                    punto: una EDO por incógnita. Las tres fases son los tres sistemas que se resuelven, en este orden, en cada paso; con{' '}
                    <InlineMath math="\Delta t=10" /> h son 72 pasos en 30 días.
                </p>
                <h4>1. Flujo <RefEc id="sist-flujo" /></h4>
                <p>
                    Euler implícito (θ = 1) del balance <InlineMath math="S_s\partial_th-\nabla\cdot(\mathbf K\nabla h)=-Q\,g_\varepsilon" />:{' '}
                    <InlineMath math="\tfrac1{\Delta t}M_S(\mathbf h^{n+1}-\mathbf h^n)+K_h\mathbf h^{n+1}=-Q_n\mathbf g(z_p)+\mathbf b_{\rm in}" />, con{' '}
                    <InlineMath math="Q_n" /> el caudal del intervalo <InlineMath math="[t_n,t_{n+1}]" /> y <InlineMath math="\mathbf K=K_z\,{\rm diag}(\alpha^2,1)" />,{' '}
                    α = 2 (<InlineMath math="K_z" /> de Kozeny–Carman con φ). Bordes: en <InlineMath math="\Gamma_{\rm in}" /> la velocidad normal
                    está prescrita (<InlineMath math="f_{\rm in}=\mathbf u\cdot\mathbf n<0" />, condición natural: entra en <InlineMath math="\mathbf b_{\rm in}" />);
                    en las paredes no hay flujo (el término de borde es nulo); en <InlineMath math="\Gamma_{\rm out}" />, salida libre{' '}
                    <InlineMath math="\partial_n(\mathbf u\cdot\mathbf n)=0" />, que con el borde vertical equivale a{' '}
                    <InlineMath math="S_s\partial_th-\partial_\tau(K_{\tau\tau}\partial_\tau h)=0" /> sobre el borde: <InlineMath math="h_\Gamma" /> evoluciona sola
                    desde <InlineMath math="h_0" /> (diferencias de tres puntos) y se impone como Dirichlet, es decir, las filas de{' '}
                    <InlineMath math="\Gamma_{\rm out}" /> se sustituyen por <InlineMath math="h_i=h_{\Gamma,i}" />. La matriz no contiene{' '}
                    <InlineMath math="Q_n" /> ni <InlineMath math="z_p" /> (el núcleo del pozo se evalúa en <InlineMath math="(x_p,z_p)" /> sin remallar y va
                    al lado derecho): se factoriza una vez y cada paso es una sustitución. Después,{' '}
                    <InlineMath math="\mathbf u^{n+1}=-\mathbf K\nabla h^{n+1}" /> y <InlineMath math="\partial_th\approx(h^{n+1}-h^n)/\Delta t" />.
                </p>
                <h4>2. C móvil <RefEc id="sist-transporte" />: el sistema por bloques y su reducción</h4>
                <p>
                    Sin reducir, el transporte acopla la móvil y las tres inmóviles ({miles(4 * NP2)} incógnitas). Euler implícito en{' '}
                    <InlineMath math="C_m" /> (<InlineMath math="\theta_C=1" />) y, en el intercambio, el promedio del trapecio{' '}
                    <InlineMath math="\tfrac12(\mathbf c^{n+1}_{{\rm im},r}+\mathbf c^n_{{\rm im},r})" />. Fila móvil:{' '}
                    <InlineMath math="\tfrac{R}{\Delta t}M_\phi(\mathbf c^{n+1}-\mathbf c^n)+(K_D+A_{\mathbf u}-S)\mathbf c^{n+1}+\sum_ra_rM_\phi\big(\mathbf c^{n+1}-\tfrac12(\mathbf c^{n+1}_{{\rm im},r}+\mathbf c^n_{{\rm im},r})\big)=\mathbf b_W^{n+1}" />,
                    de donde <InlineMath math="A_{mm}=(\tfrac{R}{\Delta t}+\sum_ra_r)M_\phi+K_D+A_{\mathbf u}-S" /> y <InlineMath math="A_{m,r}=-\tfrac{a_r}{2}M_\phi" />.
                    Fila <InlineMath math="r" /> (la de la fase 3): <InlineMath math="A_{r,m}=-a_rI" />, <InlineMath math="A_r=(\tfrac{\eta_rR}{\Delta t}+\tfrac{a_r}{2})I" />.
                    Como <InlineMath math="A_r" /> es diagonal, cada inmóvil se despeja y se sustituye en la fila móvil:{' '}
                    <InlineMath math="(A_{mm}-\sum_rA_{m,r}A_r^{-1}A_{r,m})\,\mathbf c^{n+1}=\mathbf r_m^{\,n}-\sum_rA_{m,r}A_r^{-1}\mathbf r_r^{\,n}" />, el
                    complemento de Schur. Término a término: <InlineMath math="A_{m,r}A_r^{-1}A_{r,m}=(a_r-2R\omega_r)M_\phi" />, así que{' '}
                    <InlineMath math="\sum_ra_rM_\phi" /> se convierte en <InlineMath math="2R\omega_\Sigma M_\phi" />, y el lado derecho recibe{' '}
                    <InlineMath math="2RM_\phi\sum_r\omega_r\mathbf c^n_{{\rm im},r}" />: es exactamente lo que ensambla el código. La corrección es un
                    múltiplo de <InlineMath math="M_\phi" />, de modo que <InlineMath math="A" /> tiene el patrón de la malla y cuesta lo mismo que sin MRMT.
                </p>
                <p>
                    <InlineMath math="A" /> cambia en cada paso porque <InlineMath math="\mathbf u^{n+1}" /> (en <InlineMath math="K_D" /> y{' '}
                    <InlineMath math="A_{\mathbf u}" />) y <InlineMath math="\partial_th" /> (en <InlineMath math="S" />) cambian: se ensambla y se factoriza
                    (LU directa) 72 veces por simulación. No es simétrica (advección). <InlineMath math="\mathbf D(\mathbf u)" /> es diagonal: parte molecular
                    más la mecánica con <InlineMath math="\alpha_L" />, <InlineMath math="\alpha_T" /> y <InlineMath math="\mathbf u^{n+1}" />. En el modelo
                    MRMT no hay decaimiento. Tras resolver, <InlineMath math="\mathbf c^{n+1}\leftarrow\max(\mathbf c^{n+1},0)" />.
                </p>
                <h4>3. C inmóvil <RefEc id="sist-inmovil" /></h4>
                <p>
                    Es la fila <InlineMath math="r" /> del sistema por bloques, en cada grado de libertad:{' '}
                    <InlineMath math="\eta_rR\,(\mathbf c^{n+1}_{{\rm im},r}-\mathbf c^n_{{\rm im},r})/\Delta t=a_r\big(\mathbf c^{n+1}-\tfrac12(\mathbf c^{n+1}_{{\rm im},r}+\mathbf c^n_{{\rm im},r})\big)" />.
                    Dividir entre <InlineMath math="\tfrac{\eta_rR}{\Delta t}+\tfrac{a_r}{2}" /> da los pesos <InlineMath math="2\kappa_r" /> y{' '}
                    <InlineMath math="1-2\kappa_r" />, con <InlineMath math="\kappa_r=\Delta t\,\omega_r/\eta_r" /> (<InlineMath math="\kappa_r\to1" /> si{' '}
                    <InlineMath math="\Delta t\to\infty" />, equilibrio instantáneo). Con los parámetros de las corridas,{' '}
                    <InlineMath math={`2\\kappa_r=${KAPPA.map(k => f2(2 * k)).join(',\\ ')}`} /> y{' '}
                    <InlineMath math={`1-2\\kappa_r=${KAPPA.map(k => f2(1 - 2 * k)).join(',\\ ')}`} />: en la región 1 el peso de{' '}
                    <InlineMath math="\mathbf c^n_{{\rm im},1}" /> es negativo y su recuperación puede oscilar; la elección de <InlineMath math="\theta_C" />{' '}
                    sigue abierta en la tesis. No hay sistema: {miles(3 * NP2)} divisiones por paso.
                </p>
            </Notas>
        </SlideLayout>
    );
}

A3R05.ecuaciones = ['sist-flujo', 'sist-transporte', 'sist-inmovil'];
