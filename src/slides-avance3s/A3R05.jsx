import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq, RefEc } from '../slides-avance3/ui.jsx';
import { useFases, reducida, suave } from '../slides-avance3/anim.js';
import { usePublica, Notas } from '../slides-avance3/version.jsx';
import { INFO } from './mallaConosEje.js';

// Del modelo continuo al sistema de cada paso (versión simplificada). Revisión del 28-nov-2026 (2.ª, pedido del usuario): tres
// fases —sistema por bloques con cada bloque escrito → reducción de Schur en dos pasos → sistema final A c = b— y ecuaciones
// más grandes; la fase de Galerkin pasa a las notas. El sistema por bloques es Euler implícito en C_m (θ = θ_C = 1) con el
// promedio de C_im del trapecio en el intercambio; su complemento de Schur da exactamente la matriz y el lado derecho que
// ensambla el código: codigo/fenicsx/adjoint.py, _transport_residual (suma 2Rω_Σ M_φ a la izquierda y 2R M_φ Σ ω_r c_im,r a la
// derecha) y forward.py:_mrmt_block_step (c_im ← 2κ_r c + (1 − 2κ_r) c_im, punto a punto en los grados de libertad); ω_r
// (alpha_r) en config/parameters.py. Con a_r = D_eff,r/L²: A_m,r A_r⁻¹ A_r,m = (a_r − 2Rω_r) M_φ y A_r⁻¹(−A_r,m) = 2κ_r.
// Tesis: ChaptersR/CapII_MRMT.tex, sec:II_schur y subsec:schur_theta1 (Euler implícito puro daría otros coeficientes).
// Configuración nitrato_vscale_malla_eje_g1_prom_h2: h y C_m en P2 (grados de libertad = vértices + aristas = 2V + F − 1).
const miles = (n) => n.toLocaleString('en-US').replace(/,/g, ' ');   // espacio que no corta la cifra
const NP2 = 2 * INFO.n_dominio + INFO.n_triangulos - 1;
const M = (t) => <InlineMath math={t} />;
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', GRIS = 'var(--a3-estrato)', VALIDO = 'var(--a3-valido)';

const eqBloques = String.raw`\begin{bmatrix}A_{mm}&A_{m,1}&A_{m,2}&A_{m,3}\\A_{1,m}&A_{1}&&\\A_{2,m}&&A_{2}&\\A_{3,m}&&&A_{3}\end{bmatrix}
\begin{bmatrix}\mathbf c^{n+1}\\\mathbf c^{n+1}_{{\rm im},1}\\\mathbf c^{n+1}_{{\rm im},2}\\\mathbf c^{n+1}_{{\rm im},3}\end{bmatrix}=
\begin{bmatrix}\mathbf r_m^{\,n}\\\mathbf r_1^{\,n}\\\mathbf r_2^{\,n}\\\mathbf r_3^{\,n}\end{bmatrix}`;
// cada bloque de la ecuación (3), con el dibujo que lo representa en el diagrama
const BLOQUES = [
    ['denso', String.raw`A_{mm}=\Big(\frac{R}{\Delta t}+\sum_r a_r\Big)M_\phi+K_D^{n+1}+A_{\mathbf u}^{n+1}-S^{n+1}`],
    ['malla', String.raw`A_{m,r}=-\frac{a_r}{2}\,M_\phi`],
    ['diag', String.raw`A_{r,m}=-a_r\,I,\qquad A_r=\Big(\frac{\eta_rR}{\Delta t}+\frac{a_r}{2}\Big)I`],
    ['vec', String.raw`\mathbf r_m^{\,n}=\frac{R}{\Delta t}M_\phi\,\mathbf c^n+\sum_r\frac{a_r}{2}M_\phi\,\mathbf c^n_{{\rm im},r}+\mathbf b_W^{n+1}`],
    ['vec', String.raw`\mathbf r_r^{\,n}=\Big(\frac{\eta_rR}{\Delta t}-\frac{a_r}{2}\Big)\mathbf c^n_{{\rm im},r}`],
];
const eqMatrices = String.raw`M_\phi=[(\phi N_j,N_i)],\ \ K_D=[(D\nabla N_j,\nabla N_i)],\ \ A_{\mathbf u}=[(\mathbf u\cdot\nabla N_j,N_i)],\ \ S=[(S_s\partial_th\,N_j,N_i)],\ \ a_r=\frac{D_{{\rm eff},r}}{L^2}`;
const eqSchur = String.raw`\begin{aligned}
&\mathbf c^{n+1}_{{\rm im},r}=A_r^{-1}\big(\mathbf r_r^{\,n}-A_{r,m}\mathbf c^{n+1}\big)=2\kappa_r\,\mathbf c^{n+1}+(1-2\kappa_r)\,\mathbf c^{n}_{{\rm im},r}\\[6pt]
&\Big(A_{mm}-\sum_{r}A_{m,r}A_r^{-1}A_{r,m}\Big)\mathbf c^{n+1}=\mathbf r_m^{\,n}-\sum_r A_{m,r}A_r^{-1}\mathbf r_r^{\,n},\qquad
A_{m,r}A_r^{-1}A_{r,m}=(a_r-2R\,\omega_r)\,M_\phi
\end{aligned}`;
const eqFinal = String.raw`\begin{aligned}
A\,\mathbf c^{n+1}&=\mathbf b^{\,n}\\[2pt]
A&=\Big(\frac{R}{\Delta t}+2R\,\omega_\Sigma\Big)M_\phi+K_D^{n+1}+A_{\mathbf u}^{n+1}-S^{n+1}\\[2pt]
\mathbf b^{\,n}&=\frac{R}{\Delta t}M_\phi\,\mathbf c^{n}+2R\,M_\phi\sum_{r=1}^{3}\omega_r\,\mathbf c^{n}_{{\rm im},r}+\mathbf b_W^{n+1}\\[4pt]
\omega_r&=\frac{\eta_rD_{{\rm eff},r}}{2\eta_rRL^2+\Delta t\,D_{{\rm eff},r}},\qquad \omega_\Sigma=\sum_r\omega_r,\qquad \kappa_r=\frac{\Delta t\,\omega_r}{\eta_r}
\end{aligned}`;

const FASES = [
    { n: 'Sistema por bloques', dur: 1.6, eq: eqBloques, id: 'sist-bloques',
      p: <>Euler implícito ({M('\\theta=\\theta_C=1')}, {M('\\Delta t=10')} h) y trapecio solo en el promedio de {M('C_{\\rm im}')}. Primero el
          flujo da {M('\\mathbf h^{n+1}')} y {M('\\mathbf u^{n+1}')}; luego la móvil y las tres inmóviles quedan acopladas: {miles(4 * NP2)} incógnitas.</>,
      d: <>Paso {M('n\\to n+1')}: primero el flujo, {M('(\\tfrac1{\\Delta t}M_S+K_h)\\mathbf h^{n+1}=\\tfrac1{\\Delta t}M_S\\mathbf h^n-Q^{n+1}\\mathbf g(z_p)+\\mathbf b_{\\rm in}')},
          que da {M('\\mathbf u^{n+1}')} y {M('\\partial_th')}. Luego el transporte: Euler implícito en {M('C_m')} y, en el intercambio, el promedio{' '}
          {M('\\tfrac12(\\mathbf c^{n+1}_{{\\rm im},r}+\\mathbf c^n_{{\\rm im},r})')}. La fila móvil tiene el patrón de la malla; las inmóviles son una
          ecuación por grado de libertad ({M('I')}: identidad). {miles(4 * NP2)} incógnitas acopladas.</> },
    { n: 'Reducción de Schur', dur: 2.6, eq: eqSchur,
      p: <>1) {M('A_r')} es diagonal: cada inmóvil se despeja punto a punto. 2) Se sustituye en la fila móvil: la corrección es un múltiplo de{' '}
          {M('M_\\phi')}, así que la matriz conserva el patrón de {M('A_{mm}')} y el sistema baja a {miles(NP2)} incógnitas.</>,
      d: <>Paso 1: de la fila {M('r')}, {M('\\mathbf c^{n+1}_{{\\rm im},r}=A_r^{-1}(\\mathbf r_r^{\\,n}-A_{r,m}\\mathbf c^{n+1})')}; como{' '}
          {M('A_r')} es un múltiplo de {M('I')}, {M('A_r^{-1}')} es una división en cada grado de libertad y da{' '}
          {M('2\\kappa_r\\mathbf c^{n+1}+(1-2\\kappa_r)\\mathbf c^n_{{\\rm im},r}')}. Paso 2: sustituida en la fila móvil, cada inmóvil resta{' '}
          {M('A_{m,r}A_r^{-1}A_{r,m}=(a_r-2R\\omega_r)M_\\phi')}: el complemento de Schur tiene el patrón de {M('A_{mm}')} (no añade ceros nuevos que
          rellenar) y cuesta lo mismo factorizarlo.</> },
    { n: 'Sistema final', dur: 1.8, eq: eqFinal, id: 'sist-transporte',
      p: <>Lo que resuelve el algoritmo en cada paso: {M('A\\,\\mathbf c^{n+1}=\\mathbf b^{\\,n}')}, {miles(NP2)} incógnitas, LU directa. Después, las
          tres inmóviles se recuperan punto a punto con la fórmula del paso 1.</>,
      d: <>Es la ecuación que se ensambla en el código. {M('A')} ({miles(NP2)} × {miles(NP2)}, dispersa) depende de {M('\\mathbf u^{n+1}')} por{' '}
          {M('K_D')} y {M('A_{\\mathbf u}')}, y de {M('\\partial_th')} por {M('S')}: se ensambla y se factoriza (LU) en cada paso.{' '}
          {M('\\mathbf b^{\\,n}')} solo contiene lo conocido: {M('\\mathbf c^n')}, las {M('\\mathbf c^n_{{\\rm im},r}')} y la fuente. La incógnita{' '}
          {M('x=\\mathbf c^{n+1}')} es la concentración móvil; con ella,{' '}
          {M('\\mathbf c^{n+1}_{{\\rm im},r}=2\\kappa_r\\mathbf c^{n+1}+(1-2\\kappa_r)\\mathbf c^n_{{\\rm im},r}')}. Tras resolver,{' '}
          {M('\\mathbf c^{n+1}\\leftarrow\\max(\\mathbf c^{n+1},0)')}.</> },
];
const FS_EC = ['25px', '27px', '27px'];          // tamaño de la ecuación de cada fase (versión de defensa)

// Rellenos del diagrama y de las muestras junto a cada bloque: «denso» = patrón de la malla con rigidez y advección (A_mm),
// «malla» = múltiplo de la masa M_φ (mismo patrón, A_m,r), «diag» = múltiplo de la identidad (A_r,m, A_r), «vec» = vector.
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
const Muestra = ({ tipo }) => (
    <svg viewBox="0 0 34 24" style={{ width: 34, height: 24, flex: 'none' }}>
        <Patrones />
        {tipo === 'denso' && <rect x="1" y="1" width="32" height="22" fill="url(#r05-denso)" stroke={PLUMA} strokeWidth="1.4" />}
        {tipo === 'malla' && <rect x="1" y="1" width="32" height="22" fill="url(#r05-malla)" stroke={AGUA} strokeWidth="1.2" />}
        {tipo === 'diag' && <g><rect x="1" y="1" width="32" height="22" fill="none" stroke={AGUA} strokeWidth="1.2" /><line x1="1" y1="1" x2="33" y2="23" stroke={AGUA} strokeWidth="2.2" /></g>}
        {tipo === 'vec' && <rect x="11" y="1" width="12" height="22" fill={GRIS} fillOpacity="0.45" stroke={GRIS} />}
    </svg>
);
// rótulo con subíndice dentro del SVG
const Sub = ({ b, s, sup }) => <><tspan>{b}</tspan><tspan baselineShift="sub" fontSize="78%">{s}</tspan>{sup && <tspan baselineShift="super" fontSize="78%">{sup}</tspan>}</>;
const clamp = (v) => Math.max(0, Math.min(1, v));

// Estructura por bloques del transporte. Fase 0: el sistema 4 × 4. Fase 1, en dos tiempos: (1) las filas inmóviles se
// resaltan y cada A_r «despeja» su c_im,r; (2) los bloques A_m,r entran en A_mm y las filas inmóviles suben a la fila móvil y
// desaparecen: queda A con el patrón de A_mm. Fase 2: A c = b del tamaño de C_m.
function Bloques({ fase, l, pub }) {
    const W = 580, H = 440, s = 112, si = 50, g = 10, x0 = 70, y0 = 60;
    const ej = { fontFamily: 'var(--a3-sans)', fontSize: pub ? 19 : 16, fill: 'var(--sl-muted)' };
    const et = { ...ej, fill: 'var(--sl-text)', paintOrder: 'stroke', stroke: 'var(--sl-bg)', strokeWidth: 4, strokeLinejoin: 'round' };
    const t = suave(clamp(l / 1.0));
    const t1 = fase === 1 ? suave(clamp(l / 1.0)) : 0;                  // Schur, tiempo 1: despejar
    const t2 = fase === 1 ? suave(clamp((l - 1.2) / 1.2)) : fase > 1 ? 1 : 0;   // Schur, tiempo 2: sustituir
    const pos = r => x0 + s + g + r * (si + g);                                  // columna/fila del bloque inmóvil r
    const ent = fase === 0 ? t : 1;                                              // entrada de los bloques inmóviles
    const im = ent * (1 - t2);                                                   // visibilidad de lo inmóvil
    const acerca = t2;                                                           // sin bloques inmóviles, c y b se acercan a A
    const xv = pos(3) + g + 30 - acerca * (pos(3) - pos(0)), xb = xv + si + 54;  // vector de incógnitas y lado derecho
    const subeR = r => -(pos(r) - y0) * t2, entraC = r => -(pos(r) - x0 - s / 2) * t2;
    const diag = (x, y, w, h, ancho = 2.2) => <line x1={x} y1={y} x2={x + w} y2={y + h} stroke={AGUA} strokeWidth={ancho} />;
    const esA = t2 > 0.6;
    const rotulos = fase === 0
        ? [<>4 bloques: {miles(4 * NP2)} incógnitas acopladas</>, <>rayado: patrón de la malla · diagonal: punto a punto</>]
        : fase === 1 && t2 < 0.05
            ? [<>1 · fila r: <Sub b="A" s="r" /> diagonal, se despeja <Sub b="c" s="im,r" /></>, <>una división en cada grado de libertad</>]
            : fase === 1
                ? [<>2 · A = <Sub b="A" s="mm" /> − Σ <Sub b="A" s="m,r" /><Sub b="A" s="r" sup="−1" /><Sub b="A" s="r,m" /></>, <>corrección ∝ <Sub b="M" s="φ" />: mismo patrón que <Sub b="A" s="mm" /></>]
                : [<>A c = b: {miles(NP2)} incógnitas, LU directa</>, <>después, cada <Sub b="c" s="im,r" /> punto a punto</>];
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: fase === 0 ? 300 : 340 }}>
            <Patrones />
            {/* resalte de las filas inmóviles (Schur, tiempo 1) */}
            {[0, 1, 2].map(r => (
                <rect key={`f${r}`} x={x0 - 6} y={pos(r) - 4} width={xb + 34 - x0} height={si + 8} rx="4" fill={AGUA}
                      fillOpacity={0.14 * t1 * (1 - t2)} transform={`translate(0 ${subeR(r)})`} />
            ))}
            {/* A_mm: patrón de la malla con rigidez y advección; al final, A */}
            <rect x={x0} y={y0} width={s} height={s} fill="url(#r05-denso)" stroke={t2 > 0 ? VALIDO : PLUMA} strokeWidth={1.6 + 1.6 * t2} />
            <text x={x0 + s / 2} y={y0 + s / 2 + 6} textAnchor="middle" style={{ ...et, fontWeight: 600 }} opacity={esA ? 0 : 1}><Sub b="A" s="mm" /></text>
            <text x={x0 + s / 2} y={y0 + s / 2 + 6} textAnchor="middle" style={{ ...et, fontWeight: 600, fontSize: (pub ? 19 : 16) * 1.25 }} opacity={esA ? 1 : 0}>A</text>
            <text x={x0 + s / 2} y={y0 - 10} textAnchor="middle" style={ej} opacity={im}>móvil</text>
            {[0, 1, 2].map(r => (
                <g key={r}>
                    {/* A_m,r: múltiplo de M_φ (patrón de la malla); en el tiempo 2 entra en A_mm */}
                    <g opacity={im} transform={`translate(${entraC(r)} 0)`}>
                        <rect x={pos(r)} y={y0} width={si} height={s} fill="url(#r05-malla)" stroke={AGUA} strokeWidth="1.2" />
                        <text x={pos(r) + si / 2} y={y0 + s / 2 + 5} textAnchor="middle" style={{ ...et, fontSize: (pub ? 19 : 16) * 0.95 }}><Sub b="A" s={`m,${r + 1}`} /></text>
                        <text x={pos(r) + si / 2} y={y0 - 10} textAnchor="middle" style={ej}>im {r + 1}</text>
                    </g>
                    {/* fila inmóvil r: A_r,m y A_r (múltiplos de I); en el tiempo 2 sube a la fila móvil */}
                    <g opacity={im} transform={`translate(0 ${subeR(r)})`}>
                        <rect x={x0} y={pos(r)} width={s} height={si} fill="none" stroke={AGUA} strokeWidth="1.2" />{diag(x0, pos(r), s, si)}
                        <text x={x0 + s / 2} y={pos(r) + si / 2 + 5} textAnchor="middle" style={{ ...et, fontSize: (pub ? 19 : 16) * 0.95 }}><Sub b="A" s={`${r + 1},m`} /></text>
                        <rect x={pos(r)} y={pos(r)} width={si} height={si} fill="none" stroke={AGUA} strokeWidth={1.8 + 1.4 * t1} />{diag(pos(r), pos(r), si, si, 2.2 + 1.4 * t1)}
                        <text x={pos(r) + si / 2} y={pos(r) + si / 2 + 5} textAnchor="middle" style={{ ...et, fontSize: (pub ? 19 : 16) * 0.95 }}><Sub b="A" s={r + 1} /></text>
                        <rect x={xv} y={pos(r)} width={28} height={si} fill={AGUA} fillOpacity="0.35" stroke={AGUA} />
                        <rect x={xb} y={pos(r)} width={28} height={si} fill={GRIS} fillOpacity="0.25" stroke={GRIS} />
                        {/* tiempo 1: A_r⁻¹ lleva de la fila a c_im,r */}
                        <line x1={pos(r) + si + 4} y1={pos(r) + si / 2} x2={xv - 4} y2={pos(r) + si / 2} stroke={AGUA} strokeWidth="1.8"
                              strokeDasharray="4 3" markerEnd="url(#r05-fl)" opacity={t1} />
                    </g>
                </g>
            ))}
            {/* vector de incógnitas y lado derecho */}
            <text x={xv - 18} y={y0 + s / 2 + 7} textAnchor="middle" style={{ ...ej, fontSize: 26, fill: 'var(--sl-text)' }}>·</text>
            <rect x={xv} y={y0} width={28} height={s} fill={PLUMA} fillOpacity="0.5" stroke={PLUMA} />
            <text x={xv + 14} y={y0 + s / 2 + 6} textAnchor="middle" style={et}>c</text>
            <text x={xb - 26} y={y0 + s / 2 + 7} textAnchor="middle" style={{ ...ej, fontSize: 22, fill: 'var(--sl-text)' }}>=</text>
            <rect x={xb} y={y0} width={28} height={s} fill={GRIS} fillOpacity="0.4" stroke={GRIS} />
            <text x={xb + 14} y={y0 + s / 2 + 6} textAnchor="middle" style={et} opacity={esA ? 0 : 1}><Sub b="r" s="m" /></text>
            <text x={xb + 14} y={y0 + s / 2 + 6} textAnchor="middle" style={et} opacity={esA ? 1 : 0}>b</text>
            {t2 > 0 && <rect x={x0 - 6} y={y0 - 6} width={s + 12} height={s + 12} fill="none" stroke={VALIDO} strokeWidth="2" strokeDasharray="6 4" opacity={t2} />}
            {/* fase final: después de resolver, las tres inmóviles se recuperan punto a punto desde c */}
            {fase === 2 && [0, 1, 2].map(r => (
                <g key={`rec${r}`} opacity={suave(clamp((l - 0.6 - 0.25 * r) / 0.5))}>
                    <rect x={xv} y={pos(r)} width={28} height={si} fill={AGUA} fillOpacity="0.35" stroke={AGUA} />
                    <text x={xv + 40} y={pos(r) + si / 2 + 6} style={{ ...et, fontSize: (pub ? 19 : 16) * 0.9 }}><Sub b="c" s={`im,${r + 1}`} sup="n+1" /> = 2κ<tspan baselineShift="sub" fontSize="78%">{r + 1}</tspan> c + (1 − 2κ<tspan baselineShift="sub" fontSize="78%">{r + 1}</tspan>) <Sub b="c" s={`im,${r + 1}`} sup="n" /></text>
                </g>
            ))}
            {fase === 2 && <line x1={xv + 14} y1={y0 + s + 2} x2={xv + 14} y2={pos(0) - 4} stroke={AGUA} strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#r05-fl)" opacity={suave(clamp((l - 0.4) / 0.4))} />}
            <text x={x0} y={H - 38} style={{ ...ej, fill: 'var(--sl-text)' }}>{rotulos[0]}</text>
            <text x={x0} y={H - 12} style={ej}>{rotulos[1]}</text>
        </svg>
    );
}

export default function A3R05({ theme = 'dark', entrada = 1 }) {
    const { fase, l, ir } = useFases(FASES.map(x => x.dur), entrada < 0);
    const saltar = k => ir(k, reducida());
    const pub = usePublica();
    const F = FASES[fase];
    const eq = <Eq math={F.eq} id={F.id} compacta />;
    return (
        <SlideLayout title="Del modelo continuo al sistema de cada paso" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 2px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-accent)', fontWeight: 600 }}>
                {fase + 1} · {F.n}
            </p>
            {fase === 0 ? (
                <>
                    {/* sistema (3) a la izquierda y, a la derecha, cada bloque con su muestra del diagrama */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.05fr)', gap: 20, alignItems: 'center' }}>
                        <div style={{ '--a3-fs-ec-compacta': pub ? FS_EC[0] : '23px' }}>{eq}</div>
                        <div style={{ display: 'grid', gap: 4, fontSize: pub ? 19 : 18, color: 'var(--sl-text)' }}>
                            {BLOQUES.map(([tipo, m], k) => (
                                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <Muestra tipo={tipo} /><InlineMath math={`\\displaystyle ${m}`} />
                                </div>
                            ))}
                        </div>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: pub ? 16 : 15, color: 'var(--sl-muted)', textAlign: 'center' }}><InlineMath math={eqMatrices} /></p>
                </>
            ) : (
                <div style={{ '--a3-fs-ec-compacta': pub ? FS_EC[fase] : '24px', minHeight: 150 }}>{eq}</div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)', gap: 30, alignItems: 'start', marginTop: 8 }}>
                <p style={{ margin: '4px 0 0', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.42 }}>{pub ? F.p : F.d}</p>
                <div onClick={() => saltar(fase + 1 < FASES.length ? fase + 1 : 0)} title="clic: siguiente fase" style={{ cursor: 'pointer' }}>
                    <Bloques fase={fase} l={l} pub={pub} />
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
            <Notas titulo="Discretización: de dónde sale cada término y qué se resuelve">
                <h4>0. De dónde salen las matrices (Galerkin, P2)</h4>
                <p>
                    Galerkin: se sustituye <InlineMath math="h\approx\sum_jh_j(t)N_j" />, <InlineMath math="C_m\approx\sum_jc_j(t)N_j" /> y se exige que el
                    residuo sea ortogonal a cada <InlineMath math="N_i" />. Cada operador del modelo se vuelve una matriz:{' '}
                    <InlineMath math="M_S=[(S_sN_j,N_i)]" /> y <InlineMath math="M_\phi=[(\phi N_j,N_i)]" /> (masas, consistentes),{' '}
                    <InlineMath math="K_h=[(\mathbf K\nabla N_j,\nabla N_i)]" /> y <InlineMath math="K_D=[(D(\mathbf u)\nabla N_j,\nabla N_i)]" /> (rigidez),{' '}
                    <InlineMath math="A_{\mathbf u}=[(\mathbf u\cdot\nabla N_j,N_i)]" /> (advección, no simétrica),{' '}
                    <InlineMath math="S=[(S_s\partial_th\,N_j,N_i)]" /> (almacenamiento) y los vectores <InlineMath math="\mathbf g=[(g_\varepsilon,N_i)]" />,{' '}
                    <InlineMath math="\mathbf b_{\rm in}" /> (flujo prescrito en Γ<sub>in</sub>) y <InlineMath math="\mathbf b_W=[(W_+,N_i)]" />. El intercambio{' '}
                    <InlineMath math="\lambda_r(C_m-C_{{\rm im},r})" /> con <InlineMath math="\lambda_r=\phi D_{{\rm eff},r}/L^2" /> da{' '}
                    <InlineMath math="a_rM_\phi(\mathbf c-\mathbf c_{{\rm im},r})" />, <InlineMath math="a_r=D_{{\rm eff},r}/L^2" />; la ecuación inmóvil,
                    dividida entre <InlineMath math="\phi" />, es <InlineMath math="\eta_rR\,\partial_tC_{{\rm im},r}=a_r(C_m-C_{{\rm im},r})" /> en cada
                    punto: una EDO por incógnita. En Γ<sub>out</sub> la carga se impone con la ecuación de borde de la salida libre.
                </p>
                <h4>1. Sistema por bloques</h4>
                <p>
                    <InlineMath math="\partial_t\mathbf c\approx(\mathbf c^{n+1}-\mathbf c^n)/\Delta t" /> y los demás términos se evalúan en una mezcla{' '}
                    <InlineMath math="\theta\,(\cdot)^{n+1}+(1-\theta)(\cdot)^n" />: θ = 0 explícito, θ = 1/2 Crank–Nicolson, θ = 1 Euler implícito. Las corridas usan{' '}
                    <InlineMath math="\theta=\theta_C=1" /> (<code>theta</code>, <code>theta_C</code> en la configuración): incondicionalmente estable, de
                    orden uno. En el intercambio inmóvil se usa el trapecio, de donde salen <InlineMath math="\omega_r" /> y <InlineMath math="\kappa_r" />. El
                    flujo va primero: su matriz <InlineMath math="\tfrac1{\Delta t}M_S+K_h" /> no depende de la solución y se factoriza una vez por simulación;
                    de <InlineMath math="\mathbf h^{n+1}" /> salen <InlineMath math="\mathbf u^{n+1}=-\mathbf K\nabla h^{n+1}" /> y{' '}
                    <InlineMath math="\partial_th\approx(h^{n+1}-h^n)/\Delta t" />, que entran en <InlineMath math="K_D" />, <InlineMath math="A_{\mathbf u}" /> y{' '}
                    <InlineMath math="S" />. El transporte queda como el sistema por bloques <RefEc id="sist-bloques" />. Fila móvil:{' '}
                    <InlineMath math="\tfrac{R}{\Delta t}M_\phi(\mathbf c^{n+1}-\mathbf c^n)+(K_D+A_{\mathbf u}-S)\mathbf c^{n+1}+\sum_ra_rM_\phi\big(\mathbf c^{n+1}-\tfrac12(\mathbf c^{n+1}_{{\rm im},r}+\mathbf c^n_{{\rm im},r})\big)=\mathbf b_W^{n+1}" />,
                    de donde <InlineMath math="A_{mm}" />, <InlineMath math="A_{m,r}=-\tfrac{a_r}{2}M_\phi" /> y <InlineMath math="\mathbf r_m^{\,n}" />. Fila{' '}
                    <InlineMath math="r" />, en cada grado de libertad:{' '}
                    <InlineMath math="\eta_rR\,(\mathbf c^{n+1}_{{\rm im},r}-\mathbf c^n_{{\rm im},r})/\Delta t=a_r\big(\mathbf c^{n+1}-\tfrac12(\mathbf c^{n+1}_{{\rm im},r}+\mathbf c^n_{{\rm im},r})\big)" />,
                    de donde <InlineMath math="A_{r,m}=-a_rI" />, <InlineMath math="A_r=(\tfrac{\eta_rR}{\Delta t}+\tfrac{a_r}{2})I" /> y{' '}
                    <InlineMath math="\mathbf r_r^{\,n}" />. <InlineMath math="A_{mm}" /> y <InlineMath math="A_{m,r}" /> tienen el patrón de la malla;{' '}
                    <InlineMath math="A_{r,m}" /> y <InlineMath math="A_r" /> son diagonales. Este sistema es Euler implícito en <InlineMath math="C_m" /> con el
                    promedio del trapecio para <InlineMath math="C_{\rm im}" /> en el intercambio: su complemento de Schur coincide exactamente con lo que
                    ensambla el código (comprobado término a término: <InlineMath math="A_{m,r}A_r^{-1}A_{r,m}=(a_r-2R\omega_r)M_\phi" />,{' '}
                    <InlineMath math="-A_r^{-1}A_{r,m}=2\kappa_r" />, <InlineMath math="A_r^{-1}\mathbf r_r^{\,n}=(1-2\kappa_r)\mathbf c^n_{{\rm im},r}" />). Con
                    Euler implícito puro también en <InlineMath math="C_{\rm im}" /> los coeficientes serían otros (tesis, esquema con{' '}
                    <InlineMath math="\theta_C=1" />).
                </p>
                <h4>2. Reducción de Schur</h4>
                <p>
                    De la fila <InlineMath math="r" />: <InlineMath math="\mathbf c^{n+1}_{{\rm im},r}=A_r^{-1}(\mathbf r_r^{\,n}-A_{r,m}\mathbf c^{n+1})" />, que con los
                    coeficientes del trapecio es <InlineMath math="2\kappa_r\mathbf c^{n+1}+(1-2\kappa_r)\mathbf c^n_{{\rm im},r}" />. Sustituida en la fila móvil:{' '}
                    <InlineMath math="(A_{mm}-\sum_rA_{m,r}A_r^{-1}A_{r,m})\,\mathbf c^{n+1}=\mathbf r_m^{\,n}-\sum_rA_{m,r}A_r^{-1}\mathbf r_r^{\,n}" />. La matriz entre
                    paréntesis es el complemento de Schur de las inmóviles; como las correcciones son múltiplos de <InlineMath math="M_\phi" />, tiene el patrón
                    de <InlineMath math="A_{mm}" /> y cuesta lo mismo factorizarla. Esta es la «variante de bloques»: resolver el sistema acoplado sin
                    ensamblarlo, eliminando las inmóviles. <RefEc id="sist-transporte" /> es el resultado.
                </p>
                <h4>3. Sistema final A c = b</h4>
                <p>
                    <b>A</b> <InlineMath math="=(\tfrac{R}{\Delta t}+2R\omega_\Sigma)M_\phi+K_D^{n+1}+A_{\mathbf u}^{n+1}-S^{n+1}" />: masa (con el intercambio
                    implícito sumado en <InlineMath math="2R\omega_\Sigma M_\phi" />), dispersión y advección con la velocidad nueva, y el almacenamiento.
                    Cambia en cada paso porque <InlineMath math="\mathbf u^{n+1}" /> cambia: se ensambla y se factoriza (LU directa) 72 veces por simulación.
                    No es simétrica (advección). <b>b</b> <InlineMath math="=\tfrac{R}{\Delta t}M_\phi\mathbf c^n+2RM_\phi\sum_r\omega_r\mathbf c^n_{{\rm im},r}+\mathbf b_W^{n+1}" />:
                    la masa del paso anterior, lo que las inmóviles devuelven (pesado por <InlineMath math="\omega_r" />) y la fuente. Solo depende de lo
                    conocido en <InlineMath math="t_n" />. <b>x</b> <InlineMath math="=\mathbf c^{n+1}" />: la concentración móvil en los {miles(NP2)} grados de
                    libertad. Después, <InlineMath math="\mathbf c^{n+1}_{{\rm im},r}=2\kappa_r\mathbf c^{n+1}+(1-2\kappa_r)\mathbf c^n_{{\rm im},r}" /> para{' '}
                    <InlineMath math="r=1,2,3" />, sin resolver nada más, y el recorte <InlineMath math="\mathbf c^{n+1}\leftarrow\max(\mathbf c^{n+1},0)" />.
                </p>
                <p>
                    Coeficientes: <InlineMath math="\omega_r=\eta_rD_{{\rm eff},r}/(2\eta_rRL^2+\Delta t\,D_{{\rm eff},r})" /> y{' '}
                    <InlineMath math="\kappa_r=\Delta t\,\omega_r/\eta_r" />, la fracción de la diferencia <InlineMath math="C_m-C_{{\rm im},r}" /> que se
                    transfiere en un paso (<InlineMath math="\kappa_r\to1" /> si <InlineMath math="\Delta t\to\infty" />, equilibrio instantáneo). Con los
                    parámetros de las corridas <InlineMath math="1-2\kappa_1\approx-0.09" />: en la región 1 el peso de <InlineMath math="\mathbf c^n_{{\rm im},1}" /> es
                    negativo y su recuperación puede oscilar; la elección de <InlineMath math="\theta_C" /> sigue abierta en la tesis.
                </p>
            </Notas>
        </SlideLayout>
    );
}

A3R05.ecuaciones = ['sist-bloques', 'sist-transporte'];
