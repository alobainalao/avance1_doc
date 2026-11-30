import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq } from '../slides-avance3/ui.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { BLOQUE } from './optimoBloque.js';

// Verificación del gradiente adjunto (versión simplificada). Revisión del 30-nov-2026 (pedido del usuario: columna izquierda más
// ancha, mejor distribución, y el experimento y la gráfica no convencían): la lámina pasa del cociente centrado a la prueba de
// Taylor de un lado, la de la literatura, con las MISMAS simulaciones —(1) la proyección A del gradiente adjunto en una dirección
// al azar, (2) los restos r₀ = |Ĵ(u⁰+δd) − Ĵ(u⁰)| = O(δ) y r₁ = |Ĵ(u⁰+δd) − Ĵ(u⁰) − δA| = O(δ²) solo si A es la derivada, (3) los
// dos frente a δ en log-log—. El cociente centrado anula el término δ² y por eso veía la ondulación de malla de Ĵ(z_p) (tres
// tramos); queda explicado en las notas. La dirección ya está escalada por variable: d = s⊙d̃, d̃ unitaria al azar (semilla 42),
// s = (Q_max, …, Q_max, 100 m). Datos: BLOQUE.verificacion de scripts/exportar_simplificada.py verificar inicial … (configuración
// de la optimización en el control inicial, serie 34, carga en P2), con Ĵ(u⁰) del inicial.npz.
const REAL = BLOQUE.verificacion || [];
// Restos de Taylor de un lado. rAlt: r₁ con A alterado un ERR_ALT relativo, ilustración con las mismas simulaciones (no es una
// corrida); curv = (Ĵ₊ + Ĵ₋ − 2Ĵ₀)/δ² ≈ Ĵ''(u⁰;d,d).
const ERR_ALT = 0.01;
const restos = r => r.Jmas === undefined ? r : ({
    ...r, r0: Math.abs(r.Jmas - r.J0), r1: Math.abs(r.Jmas - r.J0 - r.delta * r.adjunto),
    r1m: Math.abs(r.Jmenos - r.J0 + r.delta * r.adjunto), rAlt: Math.abs(r.Jmas - r.J0 - r.delta * (1 + ERR_ALT) * r.adjunto),
    curv: (r.Jmas + r.Jmenos - 2 * r.J0) / r.delta ** 2,
});
const porDir = dir => REAL.filter(r => r.direccion === dir).sort((a, b) => b.delta - a.delta)
    .map(r => restos({ ...r, dif: Math.abs(r.fd - r.adjunto) }));
const AZAR = porDir('azar');
const TAYLOR = AZAR.filter(r => r.r1 !== undefined);
const pendientes = (f, k) => f.slice(1).map((r, i) => Math.log10(f[i][k] / r[k]) / Math.log10(f[i].delta / r.delta));
const P1 = pendientes(TAYLOR, 'r1');
const C2 = TAYLOR.length ? TAYLOR.map(r => r.r1 / r.delta ** 2) : [];           // r₁/δ² ≈ ½Ĵ''(u⁰;d,d) si el resto es cuadrático
const C2M = C2.length ? C2.reduce((a, b) => a + b, 0) / C2.length : null;
const ULT = TAYLOR.length ? TAYLOR[TAYLOR.length - 1] : null;                    // δ menor
const D_QUIEBRE = ULT ? ERR_ALT * Math.abs(ULT.adjunto) / C2M : null;           // con A errado, δ por debajo del cual domina δ·ε|A|
const ERR_VISIBLE = ULT ? ULT.r1 / (ULT.delta * Math.abs(ULT.adjunto)) : null;  // error relativo en A que igualaría r₁ en el δ menor
const NOMBRE = { '-grad': '−∇Ĵ', grad: '−∇Ĵ', azar: 'al azar', zp: 'z_p sola' };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fmtE = v => { const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(1)}·10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(c => SUP[c]).join('')}`; };
const texE = v => { const e = Math.floor(Math.log10(Math.abs(v))); return `${(v / 10 ** e).toFixed(4)}\\cdot10^{${e}}`; };
const rango = v => `${Math.min(...v).toFixed(2)} a ${Math.max(...v).toFixed(2)}`;

const eqAdj = String.raw`A=\nabla\hat J(u^0)\cdot d=\sum_{i=1}^{73}\frac{\partial\hat J}{\partial u_i}(u^0)\,d_i`;
const eqTaylor = String.raw`\begin{aligned}r_0(\delta)&=\big|\hat J(u^0+\delta d)-\hat J(u^0)\big|=O(\delta)\\[4pt]r_1(\delta)&=\big|\hat J(u^0+\delta d)-\hat J(u^0)-\delta A\big|=O(\delta^2)\end{aligned}`;

// Prueba centrada (la que mostraba antes la lámina; ahora solo en las notas): pendiente de log e frente a log δ entre puntos
// consecutivos; régimen asintótico = el tramo final en que todas las pendientes están entre 1.5 y 2.5.
function analisis(f) {
    if (f.length < 3) return null;
    const pend = f.slice(1).map((r, i) => Math.log10(f[i].dif / r.dif) / Math.log10(f[i].delta / r.delta));
    let k = pend.length;
    while (k > 0 && pend[k - 1] > 1.5 && pend[k - 1] < 2.5) k--;
    const asin = f.slice(k);
    const pendAsin = asin.length > 1 ? Math.log10(asin[0].dif / asin[asin.length - 1].dif) / Math.log10(asin[0].delta / asin[asin.length - 1].delta) : null;
    return { pend, asin: asin.length > 1 ? asin : [], pendAsin, fuera: f.slice(0, k) };
}
const AN = analisis(AZAR);
// Cuánto mueve δ a z_p: s_zp = 100 m y la componente z_p de d̃ (semilla 42) −0.1356, así que |Δz_p| = 13.56·δ m, frente a la malla
// de 1 m del eje del pozo (malla_conos_eje).
const DZ_POR_DELTA = 100 * 0.13558;
const fmtDz = d => { const m = d * DZ_POR_DELTA; return m >= 1 ? `${m.toFixed(1)} m` : m >= 0.01 ? `${(100 * m).toFixed(m >= 0.1 ? 0 : 1)} cm` : `${(1000 * m).toFixed(1)} mm`; };

// r₀ y r₁ frente a δ en log-log; rectas de pendiente 1 y 2 por el δ menor y la ilustración con A errado
function Grafica() {
    const W = 600, H = 600, L = 72, R = 24, T = 12, B = 58;
    if (!TAYLOR.length) return <p style={{ color: 'var(--a3-pluma)', fontFamily: 'var(--a3-sans)' }}>Pendiente: Ĵ(u⁰) y los restos de Taylor.</p>;
    const ds = TAYLOR.map(r => r.delta), vals = TAYLOR.flatMap(r => [r.r0, r.r1]);
    const lx0 = Math.floor(Math.log10(Math.min(...ds))), lx1 = Math.ceil(Math.log10(Math.max(...ds)) + 0.01);
    const ly0 = Math.floor(Math.log10(Math.min(...vals)) - 0.2), ly1 = Math.ceil(Math.log10(Math.max(...vals)) + 0.2);
    const pw = W - L - R, ph = H - T - B;
    const sx = d => L + pw * (Math.log10(d) - lx0) / (lx1 - lx0);
    const sy = e => T + ph * (ly1 - Math.log10(e)) / (ly1 - ly0);
    const ang = p => -Math.atan(p * (ph / (ly1 - ly0)) / (pw / (lx1 - lx0))) * 180 / Math.PI;   // inclinación en pantalla de δᵖ
    const dMax = TAYLOR[0].delta;
    const ref = (k, p) => d => ULT[k] * (d / ULT.delta) ** p;
    const recta = (k, p) => [ULT.delta, dMax].map(d => `${sx(d)},${sy(ref(k, p)(d))}`).join(' ');
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 17, fill: 'var(--sl-muted)' };
    const pot = k => <>10<tspan dy="-8" fontSize="12">{k}</tspan></>;
    const etiqueta = (k, p, col, txt) => {
        const d = 10 ** (lx0 + 0.75), x = sx(d), y = sy(ref(k, p)(d)) - 10;
        return <text x={x} y={y} transform={`rotate(${ang(p)} ${x} ${y})`} style={{ ...eje, fontSize: 17, fontWeight: 600, fill: col }}>{txt}</text>;
    };
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            <defs><clipPath id="a3r09-area"><rect x={L} y={T} width={pw} height={ph} /></clipPath></defs>
            {Array.from({ length: ly1 - ly0 + 1 }, (_, i) => ly0 + i).map(k => (
                <g key={`y${k}`}>
                    <line x1={L} x2={W - R} y1={sy(10 ** k)} y2={sy(10 ** k)} stroke="var(--a3-filete)" strokeWidth="0.7" />
                    <text x={L - 8} y={sy(10 ** k) + 5} textAnchor="end" style={eje}>{pot(k)}</text>
                </g>
            ))}
            {Array.from({ length: lx1 - lx0 + 1 }, (_, i) => lx0 + i).map(k => (
                <g key={`x${k}`}>
                    <line x1={sx(10 ** k)} x2={sx(10 ** k)} y1={T} y2={H - B} stroke="var(--a3-filete)" strokeWidth="0.7" />
                    <text x={sx(10 ** k)} y={H - B + 22} textAnchor="middle" style={eje}>{pot(k)}</text>
                </g>
            ))}
            <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--sl-text)" />
            <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--sl-text)" />
            <text x={(L + W - R) / 2} y={H - 8} textAnchor="middle" style={{ ...eje, fill: 'var(--sl-text)' }}>paso δ</text>
            <text x={20} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 20 ${(T + H - B) / 2})`} style={{ ...eje, fill: 'var(--sl-text)' }}>resto de Taylor</text>
            <g clipPath="url(#a3r09-area)">
                <polyline points={recta('r0', 1)} fill="none" stroke="var(--a3-pluma)" strokeWidth="1.6" strokeDasharray="7 5" />
                <polyline points={recta('r1', 2)} fill="none" stroke="var(--a3-valido)" strokeWidth="1.6" strokeDasharray="7 5" />
                <polyline points={TAYLOR.map(r => `${sx(r.delta)},${sy(r.rAlt)}`).join(' ')} fill="none" stroke="var(--a3-estrato)" strokeWidth="1.4" strokeDasharray="2 4" />
                {TAYLOR.map((r, i) => <circle key={`a${i}`} cx={sx(r.delta)} cy={sy(r.rAlt)} r="3.5" fill="var(--sl-bg)" stroke="var(--a3-estrato)" strokeWidth="1.4" />)}
                {TAYLOR.map((r, i) => <circle key={`0${i}`} cx={sx(r.delta)} cy={sy(r.r0)} r="6" fill="var(--a3-pluma)" />)}
                {TAYLOR.map((r, i) => <circle key={`1${i}`} cx={sx(r.delta)} cy={sy(r.r1)} r="6" fill="var(--a3-valido)" />)}
            </g>
            {etiqueta('r0', 1, 'var(--a3-pluma)', 'pendiente 1')}
            {etiqueta('r1', 2, 'var(--a3-valido)', 'pendiente 2')}
            <g transform={`translate(${W - R - 296}, ${H - B - 100})`} style={{ ...eje, fontSize: 15 }}>
                <circle cx="7" cy="-5" r="6" fill="var(--a3-valido)" /><text x="20" y="0" style={{ fill: 'var(--sl-text)' }}>r₁: restando δA (gradiente adjunto)</text>
                <circle cx="7" cy="20" r="6" fill="var(--a3-pluma)" /><text x="20" y="25" style={{ fill: 'var(--sl-text)' }}>r₀: sin gradiente</text>
                <line x1="0" x2="14" y1="45" y2="45" stroke="var(--a3-estrato)" strokeWidth="1.4" strokeDasharray="2 4" />
                <circle cx="7" cy="45" r="3.5" fill="var(--sl-bg)" stroke="var(--a3-estrato)" strokeWidth="1.4" />
                <text x="20" y="50">r₁ con A errado {Math.round(100 * ERR_ALT)} % (ilustración:</text>
                <text x="20" y="69">mismas simulaciones, A → {(1 + ERR_ALT).toFixed(2)}·A)</text>
            </g>
        </svg>
    );
}

// Cada paso: número y título; debajo, la explicación y su ecuación o su resultado
const Paso = ({ n, titulo, sub, children }) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
        <span style={{ fontFamily: 'var(--a3-sans)', fontWeight: 700, color: 'var(--a3-agua)', fontSize: 'var(--a3-fs-seccion)' }}>{n}</span>
        <div style={{ minWidth: 0, flex: 1, lineHeight: 1.3 }}>
            <p style={{ margin: 0, fontFamily: 'var(--a3-sans)', fontWeight: 600, fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)' }}>{titulo}</p>
            <p style={{ margin: '2px 0 0', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)' }}>{sub}</p>
            {children}
        </div>
    </div>
);

export default function A3R09({ theme = 'dark' }) {
    const A0 = AZAR.length ? AZAR[0].adjunto : null;
    const eq1 = A0 !== null ? `${eqAdj}=${texE(A0)}` : eqAdj;
    const T0 = TAYLOR.length ? TAYLOR[0] : null;
    const OTRAS = ['zp', 'grad'].map(k => [k, porDir(k).filter(r => r.r1 !== undefined)]).filter(([, f]) => f.length);
    return (
        <SlideLayout title="Verificación del gradiente: ¿el adjunto da la derivada de Ĵ?" theme={theme}>
            <div style={{ display: 'grid', gridTemplateColumns: '600px minmax(0, 1fr)', columnGap: 36, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <Paso n="1" titulo="Proyección del gradiente adjunto en una dirección al azar"
                          sub={<>un directo y un adjunto dan <InlineMath math="\nabla\hat J(u^0)" />; <InlineMath math="d" />: dirección al azar de los 73 controles</>}>
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eq1} compacta /></div>
                    </Paso>
                    <Paso n="2" titulo="Prueba de Taylor: restar la parte lineal"
                          sub={<>si <InlineMath math="A" /> es la derivada, restar <InlineMath math="\delta A" /> quita todo el término de orden δ; si está mal, queda
                              un resto de orden δ</>}>
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eqTaylor} compacta /></div>
                    </Paso>
                    <Paso n="3" titulo="Experimento: r₀ y r₁ frente a δ"
                          sub={<>una simulación por δ: {TAYLOR.length || 'ocho'} pasos, de {T0 ? T0.delta : 0.3} a 10⁻⁴; en log-log, δᵖ es una recta de pendiente p</>}>
                        <p style={{ margin: '12px 0 0', padding: '4px 0 4px 14px', borderLeft: '4px solid var(--a3-valido)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                            {!TAYLOR.length ? <>Pendiente: los restos de Taylor.</>
                                : <>r₁ cae como δ² en todo el barrido (pendiente {rango(P1)} entre pasos vecinos, de {fmtE(T0.r1)} a {fmtE(ULT.r1)}); r₀,
                                    solo como δ. El adjunto da la derivada del <InlineMath math="\hat J" /> discreto. Con <InlineMath math="A" /> errado un{' '}
                                    {Math.round(100 * ERR_ALT)} %, r₁ volvería a pendiente 1 con δ &lt; {D_QUIEBRE.toFixed(2)}.</>}
                            <span className="a3-completa"> Verifica las derivadas, no el error de la malla ni del paso de tiempo.</span>
                        </p>
                    </Paso>
                </div>
                <Grafica />
            </div>
            <Notas titulo="Verificación del gradiente, paso a paso">
                <h4>1. Qué gradiente calcula el adjunto</h4>
                <p>
                    El funcional reducido <InlineMath math="\hat J(u)=J(u,y(u))" /> depende del control <InlineMath math="u=(Q_1,\dots,Q_{72},z_p)\in\mathbb R^{73}" />{' '}
                    a través del estado discreto <InlineMath math="y(u)=(\mathbf h^n,\mathbf c^n,\mathbf c^n_{{\rm im},r})_{n=1}^{72}" />, que es la solución de los
                    sistemas de cada paso, <InlineMath math="R(u,y)=0" />. Su gradiente es un vector de 73 números: la derivada parcial de{' '}
                    <InlineMath math="\hat J" /> respecto a cada caudal y a la profundidad. El método adjunto lo calcula como{' '}
                    <InlineMath math="\nabla\hat J=\partial_uJ+(\partial_uR)^{\!\top}\psi" />, con <InlineMath math="\psi" /> la solución del sistema adjunto{' '}
                    <InlineMath math="(\partial_yR)^{\!\top}\psi=-\partial_yJ" />, resuelto hacia atrás en el tiempo. Como el código deriva las ecuaciones ya
                    discretizadas («primero discretizar, luego derivar»), este gradiente es, si todo está bien, la derivada <i>exacta</i> del{' '}
                    <InlineMath math="\hat J" /> que el ordenador evalúa.
                </p>
                <h4>2. La prueba de Taylor</h4>
                <p>
                    Se fija una dirección <InlineMath math="d\in\mathbb R^{73}" /> y se compara <InlineMath math="\hat J" /> en <InlineMath math="u^0+\delta d" /> con
                    su desarrollo:
                </p>
                <BlockMath math={String.raw`\hat J(u^0+\delta d)=\hat J(u^0)+\delta\,\hat J'(u^0;d)+\tfrac{\delta^2}{2}\,\hat J''(u^0;d,d)+O(\delta^3).`} />
                <p>
                    Si solo se resta <InlineMath math="\hat J(u^0)" />, lo que queda, <InlineMath math="r_0" />, empieza por{' '}
                    <InlineMath math="\delta\,\hat J'(u^0;d)" />: cae como δ (pendiente 1 en log-log). Si además se resta <InlineMath math="\delta A" />, con{' '}
                    <InlineMath math="A=\nabla\hat J(u^0)\cdot d" /> del adjunto, queda
                </p>
                <BlockMath math={String.raw`r_1(\delta)=\Big|\,\delta\,\big(\hat J'(u^0;d)-A\big)+\tfrac{\delta^2}{2}\,\hat J''(u^0;d,d)+O(\delta^3)\Big|.`} />
                <p>
                    Si <InlineMath math="A" /> es la derivada exacta, el primer término desaparece y <InlineMath math="r_1" /> cae como δ² (pendiente 2). Si{' '}
                    <InlineMath math="A" /> tiene un error relativo ε, el término <InlineMath math="\delta\,\varepsilon|A|" /> domina en cuanto{' '}
                    <InlineMath math="\delta<2\varepsilon|A|/|\hat J''|" /> y la pendiente vuelve a 1: la prueba delata el error con un δ bastante pequeño. Cuesta{' '}
                    <InlineMath math="\hat J(u^0)" /> (ya calculado: es la primera evaluación de la optimización) y una simulación por δ. La dirección ya está
                    escalada por variable: <InlineMath math="d=s\odot\tilde d" />, con <InlineMath math="\tilde d" /> unitaria al azar (semilla 42) y{' '}
                    <InlineMath math="s=(Q_{\max},\dots,Q_{\max},100\ \mathrm m)" />, para que δ mueva caudales y profundidad en la misma proporción (sin
                    escalar, <InlineMath math="\delta=10^{-2}" /> movería <InlineMath math="z_p" /> un centímetro). Es la prueba que usan, por ejemplo, las
                    bibliotecas de adjuntos automáticos: tasa de convergencia 1 sin gradiente y 2 con él.
                </p>
                <h4>3. Qué se compara exactamente</h4>
                <p>
                    Un <b>número</b>, <InlineMath math="A=\sum_i\partial_i\hat J\,d_i" /> (un solo gradiente sirve para todas las direcciones), contra la variación
                    real de <InlineMath math="\hat J" /> a lo largo de <InlineMath math="d" />. La dirección al azar prueba una combinación de las 73 derivadas a la
                    vez: un error en cualquiera de ellas cambia <InlineMath math="A" />, salvo que su peso <InlineMath math="d_i" /> sea casi nulo.
                </p>
                <h4>4. Resultado (configuración real, dirección al azar)</h4>
                <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', margin: '4px 0 8px' }}>
                    <thead><tr>{['δ', 'r₀', 'r₁ (+δ)', 'r₁ (−δ)', 'pendiente de r₁', 'r₁/δ²'].map(h => <th key={h} style={{ textAlign: 'right', padding: '2px 10px', borderBottom: '1px solid var(--a3-filete)' }}>{h}</th>)}</tr></thead>
                    <tbody>{TAYLOR.map((r, i) => (
                        <tr key={r.delta}>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{r.delta}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtE(r.r0)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtE(r.r1)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtE(r.r1m)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{i < P1.length ? P1[i].toFixed(2) : ''}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtE(C2[i])}</td>
                        </tr>))}</tbody>
                </table>
                {TAYLOR.length > 0 && <p>
                    <InlineMath math="r_1/\delta^2" /> se queda entre {fmtE(Math.min(...C2))} y {fmtE(Math.max(...C2))} en {TAYLOR.length} pasos que cubren{' '}
                    {Math.log10(T0.delta / ULT.delta).toFixed(1)} órdenes de magnitud: es <InlineMath math="\tfrac12\hat J''(u^0;d,d)" />, y la curvatura medida aparte,{' '}
                    <InlineMath math="(\hat J_++\hat J_--2\hat J_0)/\delta^2" />, da {fmtE(ULT.curv)} (la mitad, {fmtE(ULT.curv / 2)}). Un cociente constante es la
                    firma de un resto puramente cuadrático: no queda nada de orden δ. El lado −δ da lo mismo. Al otro extremo, con el δ menor{' '}
                    <InlineMath math="r_1" /> equivale a un error relativo de {fmtE(ERR_VISIBLE)} en <InlineMath math="A" />: un error del gradiente de ese orden o
                    mayor ya habría torcido la recta.
                </p>}
                <h4>5. La curva «A errado {Math.round(100 * ERR_ALT)} %» es una ilustración</h4>
                <p>
                    No es una corrida ni un dato: usa las mismas simulaciones y sustituye <InlineMath math="A" /> por {(1 + ERR_ALT).toFixed(2)}·<InlineMath math="A" />{' '}
                    al calcular <InlineMath math="r_1" />. Enseña cómo se vería un gradiente con un {Math.round(100 * ERR_ALT)} % de error: igual que el bueno con δ
                    grandes (domina el término δ²) y con pendiente 1 por debajo de δ ≈ {D_QUIEBRE ? D_QUIEBRE.toFixed(3) : '—'}, donde{' '}
                    <InlineMath math="\delta\varepsilon|A|" /> pasa a dominar.
                </p>
                <h4>6. Criterio para dar el adjunto por correcto</h4>
                <p>
                    Dos condiciones: (i) <InlineMath math="r_1" /> cae con pendiente 2 hasta donde lo permita el redondeo (aquí, en todo el barrido); (ii) el error
                    relativo que todavía podría esconder, {ERR_VISIBLE ? fmtE(ERR_VISIBLE) : '—'}, es mucho menor que la tolerancia con la que el optimizador usa
                    el gradiente: <InlineMath math="\chi<10^{-4}" />, y un error relativo de 10⁻⁴ en <InlineMath math="\nabla\hat J" /> mueve χ en ese mismo orden
                    solo cuando el gradiente ya es pequeño. En el término de calidad solo, <InlineMath math="J_m" /> (el resto del funcional es analítico), el
                    cociente centrado da {REAL.length ? `e(J_m) ≤ ${fmtE(Math.max(...REAL.map(r => r.err_J1)))}` : 'pendiente'}.
                </p>
                <h4>7. La prueba centrada que mostraba antes la lámina</h4>
                <p>
                    Antes se comparaba <InlineMath math="A" /> con el cociente centrado{' '}
                    <InlineMath math="D_\delta=\big(\hat J(u^0+\delta d)-\hat J(u^0-\delta d)\big)/(2\delta)" />, con{' '}
                    <InlineMath math="e(\delta)=|D_\delta-A|=\tfrac{\delta^2}{6}|\hat J'''|+\dots" />. Es una prueba más fina —el término δ² se cancela por
                    simetría— y por eso ve detalles que la de un lado no ve. La dirección mueve <InlineMath math="|\Delta z_p|=13.6\,\delta" /> m y la malla del
                    eje del pozo es de 1 m:
                </p>
                <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', margin: '4px 0 8px' }}>
                    <thead><tr>{['δ', '|Δz_p|', 'D_δ − A', 'pendiente de e'].map(h => <th key={h} style={{ textAlign: 'right', padding: '2px 10px', borderBottom: '1px solid var(--a3-filete)' }}>{h}</th>)}</tr></thead>
                    <tbody>{AZAR.map((r, i) => (
                        <tr key={r.delta}>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{r.delta}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtDz(r.delta)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{(r.fd - r.adjunto > 0 ? '+' : '−') + fmtE(Math.abs(r.fd - r.adjunto))}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{AN && i < AN.pend.length ? AN.pend[i].toFixed(2) : ''}</td>
                        </tr>))}</tbody>
                </table>
                <ul>
                    <li><b>δ ≥ 0.1 (z_p se mueve ≥ 1.4 m): e se estanca en 1.25·10⁻⁵</b> (10⁻³ relativo). El cociente compara puntos separados por varias
                        celdas del eje y mide la pendiente promedio de <InlineMath math="\hat J" />, que no ve la ondulación de malla de{' '}
                        <InlineMath math="\hat J(z_p)" /> (el pozo pasa de un nodo a otro; con la carga en P2 es 11 veces menor que con P1, pero sigue ahí); el
                        adjunto da la pendiente local, que sí la incluye. La pendiente de <InlineMath math="J_m" /> en <InlineMath math="z_p" /> oscila
                        ±1.3·10⁻⁵ por metro (barrido del 27-nov).</li>
                    <li><b>10⁻² ≤ δ ≤ 3·10⁻²: transición.</b> <InlineMath math="D_\delta-A" /> cambia de signo entre 10⁻² y 3·10⁻³, así que su valor absoluto
                        cae de golpe cerca del cruce y las pendientes entre vecinos no miden nada.</li>
                    <li><b>δ ≤ 3·10⁻³ (≤ 4 cm): régimen asintótico.</b> Todo el movimiento queda dentro de una celda; <InlineMath math="e\approx0.1\,\delta^2" />{' '}
                        con pendientes{AN && AN.asin.length ? ` ${AN.pend.slice(-(AN.asin.length - 1)).map(x => x.toFixed(1)).join(', ')}` : ''}.</li>
                </ul>
                {T0 && <p>
                    Por qué la prueba de un lado no ve esa ondulación: la diferencia entre <InlineMath math="r_1" /> con +δ y con −δ es exactamente{' '}
                    <InlineMath math="2\delta\,(D_\delta-A)" />, así que el mismo efecto entra en <InlineMath math="r_1" /> como{' '}
                    <InlineMath math="\pm\delta\,(D_\delta-A)" />: con δ = {T0.delta}, {fmtE(T0.delta * T0.dif)} frente a{' '}
                    <InlineMath math="r_1" /> = {fmtE(T0.r1)}, un {(100 * T0.delta * T0.dif / T0.r1).toFixed(1)} %, invisible en la gráfica. No se contradicen: la
                    de un lado verifica el gradiente; la centrada, además, mide la ondulación del <InlineMath math="\hat J" /> discreto. El recorte{' '}
                    <InlineMath math="C\ge0" /> no interviene: sin él, <InlineMath math="\hat J" /> es idéntico en 8 cifras (diagnóstico del 27-nov).
                </p>}
                <h4>8. Otras direcciones</h4>
                <p>
                    {OTRAS.length ? OTRAS.map(([k, f]) => {
                        const p = pendientes(f, 'r1'), a = f[0], b = f[f.length - 1];
                        const media = Math.log10(a.r1 / b.r1) / Math.log10(a.delta / b.delta);
                        return <React.Fragment key={k}>
                            <b>{NOMBRE[k] || k}</b>: {f.map(r => `δ = ${r.delta}: r₁ = ${fmtE(r.r1)}`).join('; ')}
                            {p.length > 1 ? ` (pendientes entre vecinos ${p.map(x => x.toFixed(2)).join(', ')}; media ${media.toFixed(2)})` : ` (pendiente ${media.toFixed(2)})`}
                            ; curvatura <InlineMath math="(\hat J_++\hat J_--2\hat J_0)/\delta^2" /> de {fmtE(Math.min(...f.map(r => r.curv)))} a{' '}
                            {fmtE(Math.max(...f.map(r => r.curv)))}.{' '}
                        </React.Fragment>;
                    }) : 'Pendiente.'}
                    En la dirección «solo <InlineMath math="z_p" />» (<InlineMath math="|\Delta z_p|=100\,\delta" /> m) y en −∇Ĵ, que también pesa mucho en{' '}
                    <InlineMath math="z_p" /> (componente 0.63 de <InlineMath math="\tilde d" />: <InlineMath math="|\Delta z_p|=63\,\delta" /> m), la curvatura cambia en centímetros —el pozo se acerca a otro nodo del eje—, así que <InlineMath math="r_1" /> no sigue
                    una sola recta δ², pero su pendiente media es 2: cae unas cien veces por cada década de δ.
                </p>
                <h4>Cómo contarlo en la defensa</h4>
                <p>
                    Tres frases. (1) «Se compara <InlineMath math="\hat J" /> en <InlineMath math="u^0+\delta d" /> con su aproximación lineal construida con el
                    gradiente adjunto.» (2) «Sin el gradiente, el resto cae como δ; restando el término del gradiente cae como δ², cien veces por década, en todo
                    el barrido de 0.3 a 10⁻⁴.» (3) «Un gradiente con un 1 % de error se saldría de la recta por debajo de δ ≈{' '}
                    {D_QUIEBRE ? D_QUIEBRE.toFixed(2) : '—'}; con el δ menor, la prueba detectaría errores relativos de{' '}
                    {ERR_VISIBLE ? fmtE(ERR_VISIBLE) : '—'}.» Si preguntan por la prueba centrada: es más fina y ve la ondulación de malla de{' '}
                    <InlineMath math="\hat J(z_p)" /> cuando el pozo se mueve más de una celda; no es un error del adjunto.
                </p>
                <h4>9. Limitaciones de esta verificación</h4>
                <ul>
                    <li>Comprueba la derivada del <InlineMath math="\hat J" /> <b>discreto</b>: que el código deriva bien lo que calcula. No dice nada de la
                        distancia entre el <InlineMath math="\hat J" /> discreto y el continuo (error de malla y de paso de tiempo), ni de si el modelo es el
                        correcto.</li>
                    <li>Es <b>local</b> (en <InlineMath math="u^0" />) y <b>direccional</b>: tres direcciones no son 73. Una derivada mal calculada que sea
                        pequeña en esas direcciones pasaría; por eso una de ellas es la que usa el optimizador y otra aísla <InlineMath math="z_p" />.</li>
                    <li>Supone <InlineMath math="\hat J" /> suave entre <InlineMath math="u^0" /> y <InlineMath math="u^0+\delta d" />: el recorte{' '}
                        <InlineMath math="\mathbf c\leftarrow\max(\mathbf c,0)" /> y la dependencia de la malla en <InlineMath math="z_p" /> pueden introducir
                        quiebres que el adjunto no ve; la prueba centrada (nota 7) los mide.</li>
                    <li>Dice si <InlineMath math="\nabla\hat J" /> es correcto, no si es <b>útil</b>: un gradiente exacto de un funcional mal escalado sigue
                        dando una optimización lenta.</li>
                </ul>
                <h4>Prueba corta y configuración real</h4>
                <p>
                    Prueba corta: 3 pasos de 10 h, <InlineMath math="C_0\equiv1" />, dos regiones inmóviles y malla gruesa; cuatro direcciones (−∇Ĵ, Q
                    uniforme, Q al azar y (Q, z_p) al azar); sirve para depurar porque cada evaluación tarda segundos. Configuración real: la de la
                    optimización en el control inicial, con la carga en P2; <InlineMath math="\hat J(u^0)" /> = {T0 ? T0.J0.toFixed(10) : '—'}.
                </p>
            </Notas>
        </SlideLayout>
    );
}

A3R09.ecuaciones = [];
