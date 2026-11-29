import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq, RefEc } from '../slides-avance3/ui.jsx';
import { useFases, reducida, suave } from '../slides-avance3/anim.js';
import { usePublica, Notas } from '../slides-avance3/version.jsx';
import { INFO } from './mallaConosEje.js';

// Del modelo continuo al sistema de cada paso (versión simplificada). Revisión del 28-nov-2026: cuatro fases que siguen la
// secuencia del procedimiento —espacio (Galerkin) → tiempo (método θ) → reducción de Schur → sistema final A c = b— con la
// estructura por bloques dibujada a la derecha. Expresiones de la implementación que usa la optimización:
// codigo/fenicsx/adjoint.py, _flow_residual (flujo, θ = 1), _transport_residual (transporte MRMT por bloques, θ_C = 1:
// suma 2Rω_Σ M_φ a la izquierda y 2R M_φ Σ ω_r c_im,r a la derecha) y _mrmt_block_step de forward.py (recuperación de las
// inmóviles); ω_r (alpha_r) en config/parameters.py. Esquema por bloques y reducción de Schur: tesis ChaptersR/CapII_MRMT.tex,
// §«Esquema por bloques: complemento de Schur» (sec:II_schur, subsec:schur_theta1) y Anexo C. Configuración
// nitrato_vscale_malla_eje_g1_prom_h2: h y C_m en P2 (grados de libertad = vértices + aristas = 2V + F − 1).
const miles = (n) => n.toLocaleString('en-US').replace(/,/g, ' ');   // espacio que no corta la cifra
const NP2 = 2 * INFO.n_dominio + INFO.n_triangulos - 1;
const M = (t) => <InlineMath math={t} />;
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', GRIS = 'var(--a3-estrato)', VALIDO = 'var(--a3-valido)';

const eqSemi = String.raw`\begin{aligned}
&M_S\,\dot{\mathbf h}+K_h\,\mathbf h=-Q(t)\,\mathbf g(z_p)+\mathbf b_{\rm in}\\[3pt]
&R\,M_\phi\,\dot{\mathbf c}+\big[K_D(\mathbf u)+A_{\mathbf u}-S\big]\mathbf c+\sum_{r=1}^{3}a_r M_\phi(\mathbf c-\mathbf c_{{\rm im},r})=\mathbf b_W,
\qquad \eta_rR\,\dot{\mathbf c}_{{\rm im},r}=a_r(\mathbf c-\mathbf c_{{\rm im},r})
\end{aligned}`;
const eqTheta = String.raw`\begin{aligned}
&\Big(\tfrac{1}{\Delta t}M_S+\theta K_h\Big)\mathbf h^{n+1}=\Big(\tfrac{1}{\Delta t}M_S-(1-\theta)K_h\Big)\mathbf h^{n}-Q^{n+1}\mathbf g(z_p)+\mathbf b_{\rm in}\\[4pt]
&\begin{bmatrix}A_{mm}&A_{m,1}&A_{m,2}&A_{m,3}\\A_{1,m}&A_{1}&&\\A_{2,m}&&A_{2}&\\A_{3,m}&&&A_{3}\end{bmatrix}
\begin{bmatrix}\mathbf c^{n+1}\\\mathbf c^{n+1}_{{\rm im},1}\\\mathbf c^{n+1}_{{\rm im},2}\\\mathbf c^{n+1}_{{\rm im},3}\end{bmatrix}=
\begin{bmatrix}\mathbf r_m^{\,n}\\\mathbf r_1^{\,n}\\\mathbf r_2^{\,n}\\\mathbf r_3^{\,n}\end{bmatrix}
\end{aligned}`;
const eqSchur = String.raw`\begin{aligned}
&A_r\ \text{diagonal}\ \Rightarrow\ \mathbf c^{n+1}_{{\rm im},r}=A_r^{-1}\big(\mathbf r_r^{\,n}-A_{r,m}\mathbf c^{n+1}\big)
=2\kappa_r\,\mathbf c^{n+1}+(1-2\kappa_r)\,\mathbf c^{n}_{{\rm im},r}\\[4pt]
&\Big(A_{mm}-\sum_{r}A_{m,r}A_r^{-1}A_{r,m}\Big)\mathbf c^{n+1}=\mathbf r_m^{\,n}-\sum_r A_{m,r}A_r^{-1}\mathbf r_r^{\,n}
\end{aligned}`;
const eqFinal = String.raw`\begin{aligned}
&\underbrace{\Big[\Big(\tfrac{R}{\Delta t}+2R\,\omega_\Sigma\Big)M_\phi+K_D^{n+1}+A_{\mathbf u}^{n+1}-S^{n+1}\Big]}_{A}\;
\underbrace{\mathbf c^{n+1}}_{x}
=\underbrace{\tfrac{R}{\Delta t}M_\phi\,\mathbf c^{n}+2R\,M_\phi\sum_{r=1}^{3}\omega_r\,\mathbf c^{n}_{{\rm im},r}+\mathbf b_W^{n+1}}_{b}\\[4pt]
&\omega_r=\frac{\eta_rD_{{\rm eff},r}}{2\eta_rRL^2+\Delta t\,D_{{\rm eff},r}},\qquad \omega_\Sigma=\textstyle\sum_r\omega_r,\qquad \kappa_r=\frac{\Delta t\,\omega_r}{\eta_r}
\end{aligned}`;

const FASES = [
    { n: 'Espacio', dur: 1.4, eq: eqSemi,
      p: <>Galerkin con P2 para {M('h')} y {M('C_m')}: {miles(NP2)} incógnitas cada una. Queda un sistema de EDO en el tiempo. Las
          inmóviles no tienen matriz: una EDO por incógnita.</>,
      d: <>Bases {M('\\{N_i\\}')} de P2 (vértices y aristas: {miles(NP2)} incógnitas para {M('h')} y otras tantas para {M('C_m')}).
          Multiplicar por {M('N_i')} e integrar da un sistema de EDO en el tiempo con {M('M_S=[(S_sN_j,N_i)]')}, {M('K_h=[(\\mathbf K\\nabla N_j,\\nabla N_i)]')},{' '}
          {M('M_\\phi=[(\\phi N_j,N_i)]')}, {M('K_D=[(D\\nabla N_j,\\nabla N_i)]')}, {M('A_{\\mathbf u}=[(\\mathbf u\\cdot\\nabla N_j,N_i)]')},{' '}
          {M('S=[(S_s\\partial_th\\,N_j,N_i)]')} y {M('a_r=D_{{\\rm eff},r}/L^2')}. Como {M('\\lambda_r')} y {M('\\phi_{{\\rm im},r}')} son
          proporcionales a {M('\\phi')}, la ecuación inmóvil se reduce a una EDO por incógnita: no hay matriz que invertir.</> },
    { n: 'Tiempo: método θ', dur: 1.6, eq: eqTheta,
      p: <>Paso {M('n\\to n+1')} con {M('\\theta=\\theta_C=1')} (Euler implícito, {M('\\Delta t=10')} h). Primero el flujo, que da{' '}
          {M('\\mathbf u^{n+1}')}; luego el transporte: móvil y tres inmóviles acopladas en un sistema por bloques de {miles(4 * NP2)} incógnitas.</>,
      d: <>El método θ pesa el instante nuevo con {M('\\theta')} y el anterior con {M('1-\\theta')}; las corridas usan{' '}
          {M('\\theta=\\theta_C=1')} (Euler implícito) y el trapecio solo en el intercambio inmóvil. El flujo se resuelve primero (su matriz
          no cambia: se factoriza una vez); con {M('\\mathbf u^{n+1}=-\\mathbf K\\nabla h^{n+1}')} se arma el transporte. Al discretizar en
          el tiempo, la móvil y las tres inmóviles del paso {M('n+1')} quedan acopladas: un sistema por bloques de {miles(4 * NP2)} incógnitas,
          con {M('A_{m,r}')}, {M('A_{r,m}')} proporcionales a {M('M_\\phi')} y {M('A_r')} diagonal.</> },
    { n: 'Reducción de Schur', dur: 1.8, eq: eqSchur,
      p: <>{M('A_r')} es diagonal: cada inmóvil se despeja incógnita por incógnita y se sustituye en la fila móvil. Queda un solo sistema del
          tamaño de {M('C_m')}: el complemento de Schur.</>,
      d: <>Como {M('A_r')} es diagonal, {M('A_r^{-1}')} se aplica incógnita por incógnita: la fila {M('r')} da {M('\\mathbf c^{n+1}_{{\\rm im},r}')} en
          función de {M('\\mathbf c^{n+1}')} y del paso anterior ({M('2\\kappa_r')} y {M('1-2\\kappa_r')} salen del trapecio en el intercambio).
          Al sustituir en la fila móvil desaparecen las inmóviles y queda el complemento de Schur{' '}
          {M('A_{mm}-\\sum_rA_{m,r}A_r^{-1}A_{r,m}')}: las correcciones son múltiplos de {M('M_\\phi')}, así que no cambian el patrón de{' '}
          {M('A_{mm}')} ni añaden ceros nuevos que rellenar.</> },
    { n: 'Sistema final', dur: 1.8, eq: eqFinal,
      p: <>Lo que resuelve el algoritmo en cada paso: {M('A\\,\\mathbf c^{n+1}=\\mathbf b^{\\,n}')}, {miles(NP2)} incógnitas, LU directa. Después, las
          tres inmóviles se recuperan incógnita por incógnita con la fórmula de la fase anterior.</>,
      d: <>Es la ecuación que se ensambla en el código. {M('A')} ({miles(NP2)} × {miles(NP2)}, dispersa) depende de {M('\\mathbf u^{n+1}')} por{' '}
          {M('K_D')} y {M('A_{\\mathbf u}')}, y de {M('\\partial_th')} por {M('S')}: se ensambla y se factoriza (LU) en cada paso.{' '}
          {M('\\mathbf b^{\\,n}')} solo contiene lo conocido: {M('\\mathbf c^n')} y las {M('\\mathbf c^n_{{\\rm im},r}')} del paso anterior y la
          fuente. La incógnita {M('x=\\mathbf c^{n+1}')} es la concentración móvil; con ella, {M('\\mathbf c^{n+1}_{{\\rm im},r}=2\\kappa_r\\mathbf c^{n+1}+(1-2\\kappa_r)\\mathbf c^n_{{\\rm im},r}')}.
          Tras resolver, {M('\\mathbf c^{n+1}\\leftarrow\\max(\\mathbf c^{n+1},0)')}.</> },
];

// Estructura por bloques del transporte: en la fase 1 aparece el sistema 4 × 4; en la 2 las inmóviles se eliminan (se
// desvanecen y las flechas llevan sus bloques a la fila móvil); en la 3 queda A c = b del tamaño de C_m. Fase 0: los dos
// vectores de incógnitas (h y C_m, P2) con su tamaño.
function Bloques({ fase, l, pub }) {
    const W = 580, H = 440, s = 112, si = 50, g = 10, x0 = 70, y0 = 60;
    const ej = { fontFamily: 'var(--a3-sans)', fontSize: pub ? 19 : 16, fill: 'var(--sl-muted)' };
    const t = suave(Math.min(1, l / 1.0));
    const im = fase === 1 ? t : fase === 2 ? 1 - 0.78 * t : fase >= 3 ? 0 : 0;      // visibilidad de los bloques inmóviles
    const pos = r => x0 + s + g + r * (si + g);                                  // columna/fila del bloque inmóvil r
    // vector de incógnitas y lado derecho; en la fase final (sin bloques inmóviles) se acercan a A
    const acerca = fase >= 3 ? t : 0;
    const xv = pos(3) + g + 30 - acerca * (pos(3) - pos(0)), xb = xv + si + 54;
    const diag = (x, y, w, h) => <line x1={x} y1={y} x2={x + w} y2={y + h} stroke={AGUA} strokeWidth="2.4" />;
    if (fase === 0) {
        return (
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: 350 }}>
                <g opacity={t}>
                    <text x={W / 2} y={44} textAnchor="middle" style={{ ...ej, fill: 'var(--sl-text)' }}>incógnitas por paso de tiempo (P2)</text>
                    {[['h', 'carga', AGUA, 110], ['C', 'móvil', PLUMA, 210], ['C', 'inmóvil 1', GRIS, 280], ['C', 'inmóvil 2', GRIS, 320], ['C', 'inmóvil 3', GRIS, 360]].map(([v, n, c, y], k) => (
                        <g key={k}>
                            <rect x={120} y={y - 14} width={k < 2 ? 300 : 300} height={k < 2 ? 28 : 24} rx="3" fill={c} fillOpacity={k < 2 ? 0.75 : 0.35} />
                            <text x={108} y={y + 6} textAnchor="end" style={{ ...ej, fill: 'var(--sl-text)' }}>{n}</text>
                            <text x={428} y={y + 6} style={ej}>{miles(NP2)}</text>
                        </g>
                    ))}
                    <text x={W / 2} y={H - 10} textAnchor="middle" style={ej}>{miles(INFO.n_dominio)} nodos · {miles(INFO.n_triangulos)} triángulos</text>
                </g>
            </svg>
        );
    }
    const finalA = fase >= 3 ? t : 0;
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: 350 }}>
            <defs>
                <pattern id="r05-denso" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="6" stroke={PLUMA} strokeWidth="1.6" strokeOpacity="0.55" />
                </pattern>
                <marker id="r05-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M0,0 L10,5 L0,10 z" fill={GRIS} />
                </marker>
            </defs>
            {/* bloque móvil A_mm (denso) */}
            <rect x={x0} y={y0} width={s} height={s} fill="url(#r05-denso)" stroke={fase >= 3 ? VALIDO : PLUMA} strokeWidth={fase >= 3 ? 3 : 1.6} />
            <text x={x0 + s / 2} y={y0 + s / 2 + 6} textAnchor="middle" style={{ ...ej, fill: 'var(--sl-text)', fontWeight: 600 }}>{fase >= 3 ? 'A' : 'A'}<tspan dy="4" fontSize="12">{fase >= 3 ? '' : 'mm'}</tspan></text>
            {/* bloques inmóviles: acoplamientos (diagonales, múltiplos de M_φ) y A_r diagonal */}
            <g opacity={im}>
                {[0, 1, 2].map(r => (
                    <g key={r}>
                        <rect x={pos(r)} y={y0} width={si} height={s} fill="none" stroke={AGUA} strokeWidth="1.2" />{diag(pos(r), y0, si, s)}
                        <rect x={x0} y={pos(r)} width={s} height={si} fill="none" stroke={AGUA} strokeWidth="1.2" />{diag(x0, pos(r), s, si)}
                        <rect x={pos(r)} y={pos(r)} width={si} height={si} fill="none" stroke={AGUA} strokeWidth="1.8" />{diag(pos(r), pos(r), si, si)}
                        <text x={pos(r) + si / 2} y={y0 - 8} textAnchor="middle" style={ej}>im {r + 1}</text>
                    </g>
                ))}
                <text x={x0 + s / 2} y={y0 - 8} textAnchor="middle" style={ej}>móvil</text>
            </g>
            {/* flechas de la eliminación (fase 2): los bloques inmóviles entran en la fila móvil */}
            {fase === 2 && [0, 1, 2].map(r => (
                <line key={r} x1={pos(r) + si / 2} y1={pos(r)} x2={x0 + s - 6 - 14 * r} y2={y0 + s - 6} stroke={GRIS} strokeWidth="1.6"
                      strokeDasharray="4 3" markerEnd="url(#r05-fl)" opacity={t} />
            ))}
            {/* vector de incógnitas e igualdad */}
            <text x={xv - 18} y={y0 + s / 2 + 7} textAnchor="middle" style={{ ...ej, fontSize: 26, fill: 'var(--sl-text)' }}>·</text>
            <rect x={xv} y={y0} width={28} height={s} fill={PLUMA} fillOpacity="0.5" stroke={PLUMA} />
            <text x={xv + 14} y={y0 + s / 2 + 6} textAnchor="middle" style={{ ...ej, fill: 'var(--sl-text)' }}>c</text>
            <g opacity={im}>
                {[0, 1, 2].map(r => <rect key={r} x={xv} y={pos(r)} width={28} height={si} fill={AGUA} fillOpacity="0.35" stroke={AGUA} />)}
            </g>
            <text x={xb - 26} y={y0 + s / 2 + 7} textAnchor="middle" style={{ ...ej, fontSize: 22, fill: 'var(--sl-text)' }}>=</text>
            <rect x={xb} y={y0} width={28} height={s} fill={GRIS} fillOpacity="0.4" stroke={GRIS} />
            <text x={xb + 14} y={y0 + s / 2 + 6} textAnchor="middle" style={{ ...ej, fill: 'var(--sl-text)' }}>{fase >= 3 ? 'b' : 'r'}</text>
            <g opacity={im}>
                {[0, 1, 2].map(r => <rect key={r} x={xb} y={pos(r)} width={28} height={si} fill={GRIS} fillOpacity="0.25" stroke={GRIS} />)}
            </g>
            {/* rótulos */}
            <text x={x0} y={H - 38} style={{ ...ej, fill: 'var(--sl-text)' }}>
                {fase === 1 ? `4 bloques: ${miles(4 * NP2)} incógnitas acopladas` : fase === 2 ? 'A_r diagonal: se despeja y se sustituye' : `A c = b: ${miles(NP2)} incógnitas, LU directa`}
            </text>
            <text x={x0} y={H - 12} style={ej}>
                {fase === 1 ? 'rayado: K_D + A_u (denso); diagonal: M_φ' : fase === 2 ? 'las correcciones son múltiplos de M_φ: mismo patrón' : 'luego c_im,r se recupera punto a punto'}
            </text>
            {finalA > 0 && <rect x={x0 - 6} y={y0 - 6} width={s + 12} height={s + 12} fill="none" stroke={VALIDO} strokeWidth="2" strokeDasharray="6 4" opacity={finalA} />}
        </svg>
    );
}

export default function A3R05({ theme = 'dark', entrada = 1 }) {
    const { fase, l, ir } = useFases(FASES.map(x => x.dur), entrada < 0);
    const saltar = k => ir(k, reducida());
    const pub = usePublica();
    const F = FASES[fase];
    return (
        <SlideLayout title="Del modelo continuo al sistema de cada paso" theme={theme} justify="flex-start">
            {/* arriba la ecuación de la fase a todo el ancho; abajo el texto y el diagrama de bloques */}
            <p style={{ margin: '0 0 2px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-accent)', fontWeight: 600 }}>
                {fase + 1} · {F.n}
            </p>
            <div style={{ '--a3-fs-ec-compacta': pub ? '22px' : '21px', minHeight: pub ? 190 : 170 }}>
                <Eq math={F.eq} id={fase === 3 ? 'sist-transporte' : fase === 1 ? 'sist-flujo' : undefined} compacta />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: 30, alignItems: 'start', marginTop: 6 }}>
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
                <h4>1. Espacio</h4>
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
                <h4>2. Tiempo: método θ</h4>
                <p>
                    <InlineMath math="\partial_t\mathbf c\approx(\mathbf c^{n+1}-\mathbf c^n)/\Delta t" /> y los demás términos se evalúan en una mezcla{' '}
                    <InlineMath math="\theta\,(\cdot)^{n+1}+(1-\theta)(\cdot)^n" />: θ = 0 explícito, θ = 1/2 Crank–Nicolson, θ = 1 Euler implícito. Las corridas usan{' '}
                    <InlineMath math="\theta=\theta_C=1" /> (<code>theta</code>, <code>theta_C</code> en la configuración): incondicionalmente estable, de
                    orden uno. En el intercambio inmóvil se usa el trapecio, de donde salen <InlineMath math="\omega_r" /> y <InlineMath math="\kappa_r" />. El
                    flujo va primero: su matriz <InlineMath math="\tfrac1{\Delta t}M_S+K_h" /> no depende de la solución y se factoriza una vez por simulación;
                    de <InlineMath math="\mathbf h^{n+1}" /> salen <InlineMath math="\mathbf u^{n+1}=-\mathbf K\nabla h^{n+1}" /> y{' '}
                    <InlineMath math="\partial_th\approx(h^{n+1}-h^n)/\Delta t" />, que entran en <InlineMath math="K_D" />, <InlineMath math="A_{\mathbf u}" /> y{' '}
                    <InlineMath math="S" />. El transporte queda como un sistema por bloques: fila móvil con <InlineMath math="A_{mm}" /> (denso: rigidez,
                    advección, masa) y tres filas inmóviles con <InlineMath math="A_r" /> diagonal; los acoplamientos <InlineMath math="A_{m,r}" />,{' '}
                    <InlineMath math="A_{r,m}" /> son múltiplos de <InlineMath math="M_\phi" />.
                </p>
                <h4>3. Reducción de Schur</h4>
                <p>
                    De la fila <InlineMath math="r" />: <InlineMath math="\mathbf c^{n+1}_{{\rm im},r}=A_r^{-1}(\mathbf r_r^{\,n}-A_{r,m}\mathbf c^{n+1})" />, que con los
                    coeficientes del trapecio es <InlineMath math="2\kappa_r\mathbf c^{n+1}+(1-2\kappa_r)\mathbf c^n_{{\rm im},r}" />. Sustituida en la fila móvil:{' '}
                    <InlineMath math="(A_{mm}-\sum_rA_{m,r}A_r^{-1}A_{r,m})\,\mathbf c^{n+1}=\mathbf r_m^{\,n}-\sum_rA_{m,r}A_r^{-1}\mathbf r_r^{\,n}" />. La matriz entre
                    paréntesis es el complemento de Schur de las inmóviles; como las correcciones son múltiplos de <InlineMath math="M_\phi" />, tiene el patrón
                    de <InlineMath math="A_{mm}" /> y cuesta lo mismo factorizarla. Esta es la «variante de bloques»: resolver el sistema acoplado sin
                    ensamblarlo, eliminando las inmóviles. <RefEc id="sist-transporte" /> es el resultado.
                </p>
                <h4>4. Sistema final A c = b</h4>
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

A3R05.ecuaciones = ['sist-flujo', 'sist-transporte'];
