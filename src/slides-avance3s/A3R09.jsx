import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq } from '../slides-avance3/ui.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { BLOQUE } from './optimoBloque.js';

// Verificación del gradiente adjunto (versión simplificada). Revisión del 30-nov-2026 (pedido del usuario: «se calcula la
// diferencia finita centrada en una dirección aleatoria, se calcula la proyección del gradiente y se restan; si el gradiente
// por el adjunto está bien el error es de orden dos, que en log-log es una recta de pendiente dos»; los restos r₀, r₁ de la
// prueba de Taylor de un lado sobraban y se quitan): tres pasos —(1) D_δ, cociente centrado en una dirección al azar, (2) la
// proyección A del gradiente adjunto en esa dirección, (3) e(δ) = |D_δ − A| = O(δ²) frente a δ en log-log—. La gráfica marca
// qué puntos están en el tramo en que Ĵ es suave (pendiente ≈ 2) y cuáles no (el pozo se mueve decímetros o metros sobre la
// malla del eje y el cociente promedia la ondulación de Ĵ(z_p)). La dirección ya está escalada por variable: d = s⊙d̃, d̃
// unitaria al azar (semilla 42), s = (Q_max, …, Q_max, 100 m). Datos: BLOQUE.verificacion de scripts/exportar_simplificada.py
// verificar inicial … (configuración de la optimización en el control inicial, serie 34, carga en P2).
const REAL = BLOQUE.verificacion || [];
const porDir = dir => REAL.filter(r => r.direccion === dir).sort((a, b) => b.delta - a.delta)
    .map(r => ({ ...r, dif: Math.abs(r.fd - r.adjunto) }));
const AZAR = porDir('azar');
const NOMBRE = { '-grad': '−∇Ĵ', grad: '−∇Ĵ', azar: 'al azar', zp: 'z_p sola' };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fmtE = v => { const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(1)}·10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(c => SUP[c]).join('')}`; };
const texE = v => { const e = Math.floor(Math.log10(Math.abs(v))); return `${(v / 10 ** e).toFixed(4)}\\cdot10^{${e}}`; };

const eqFD = String.raw`D_\delta=\frac{\hat J(u^0+\delta d)-\hat J(u^0-\delta d)}{2\delta}`;
const eqAdj = String.raw`A=\nabla\hat J(u^0)\cdot d=\sum_{i=1}^{73}\frac{\partial\hat J}{\partial u_i}(u^0)\,d_i`;
const eqErr = String.raw`e(\delta)=\big|D_\delta-A\big|=O(\delta^2)`;

// Pendiente de log e frente a log δ entre puntos consecutivos; tramo suave = el tramo final (δ pequeños) en que todas las
// pendientes están entre 1.5 y 2.5; su pendiente es la de mínimos cuadrados y C la constante de e ≈ C·δ² (media geométrica
// de e/δ²), que fija la recta de referencia.
function analisis(f) {
    if (f.length < 3) return null;
    const pend = f.slice(1).map((r, i) => Math.log10(f[i].dif / r.dif) / Math.log10(f[i].delta / r.delta));
    let k = pend.length;
    while (k > 0 && pend[k - 1] > 1.5 && pend[k - 1] < 2.5) k--;
    const suave = f.slice(k);
    if (suave.length < 2) return { pend, suave: [], fuera: f };
    const x = suave.map(r => Math.log10(r.delta)), y = suave.map(r => Math.log10(r.dif));
    const mx = x.reduce((a, b) => a + b, 0) / x.length, my = y.reduce((a, b) => a + b, 0) / y.length;
    const ajuste = x.reduce((s, xi, i) => s + (xi - mx) * (y[i] - my), 0) / x.reduce((s, xi) => s + (xi - mx) ** 2, 0);
    const C = 10 ** (y.reduce((s, yi, i) => s + yi - 2 * x[i], 0) / y.length);
    return { pend, suave, fuera: f.slice(0, k), ajuste, C, pendSuave: pend.slice(k) };
}
const AN = analisis(AZAR);
const ULT = AZAR.length ? AZAR[AZAR.length - 1] : null;                         // δ menor
// Cuánto mueve δ a z_p: s_zp = 100 m y la componente z_p de d̃ (semilla 42) −0.1356, así que |Δz_p| = 13.56·δ m, frente a la malla
// de 1 m del eje del pozo (malla_conos_eje).
const DZ_POR_DELTA = 100 * 0.13558;
const fmtDz = d => { const m = d * DZ_POR_DELTA; return m >= 1 ? `${m.toFixed(1)} m` : m >= 0.01 ? `${(100 * m).toFixed(m >= 0.1 ? 0 : 1)} cm` : `${(1000 * m).toFixed(1)} mm`; };

// e(δ) frente a δ en log-log: puntos llenos en el tramo suave, huecos fuera de él; recta de pendiente 2 con la constante del
// tramo suave
function Grafica() {
    const W = 600, H = 600, L = 72, R = 24, T = 12, B = 58;
    if (!AZAR.length || !AN) return <p style={{ color: 'var(--a3-pluma)', fontFamily: 'var(--a3-sans)' }}>Pendiente: barrido en δ.</p>;
    const ds = AZAR.map(r => r.delta), vals = AZAR.map(r => r.dif);
    const lx0 = Math.floor(Math.log10(Math.min(...ds))), lx1 = Math.ceil(Math.log10(Math.max(...ds)) + 0.01);
    const ly0 = Math.floor(Math.log10(Math.min(...vals)) - 0.2), ly1 = Math.ceil(Math.log10(Math.max(...vals)) + 0.2);
    const pw = W - L - R, ph = H - T - B;
    const sx = d => L + pw * (Math.log10(d) - lx0) / (lx1 - lx0);
    const sy = e => T + ph * (ly1 - Math.log10(e)) / (ly1 - ly0);
    const ang = -Math.atan(2 * (ph / (ly1 - ly0)) / (pw / (lx1 - lx0))) * 180 / Math.PI;   // inclinación en pantalla de δ²
    const enSuave = new Set(AN.suave.map(r => r.delta));
    const ref = d => AN.C * d ** 2;
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 17, fill: 'var(--sl-muted)' };
    const pot = k => <>10<tspan dy="-8" fontSize="12">{k}</tspan></>;
    const dEt = 10 ** (lx0 + 1.25), xEt = sx(dEt) - 26, yEt = sy(ref(dEt)) - 22;
    const dFuera = AN.fuera.length ? AN.fuera[AN.fuera.length - 1].delta : null;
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
            <text x={20} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 20 ${(T + H - B) / 2})`} style={{ ...eje, fill: 'var(--sl-text)' }}>error e(δ) = |D<tspan baselineShift="sub" fontSize="13">δ</tspan> − A|</text>
            <g clipPath="url(#a3r09-area)">
                <line x1={sx(10 ** lx0)} y1={sy(ref(10 ** lx0))} x2={sx(10 ** lx1)} y2={sy(ref(10 ** lx1))} stroke="var(--a3-agua)" strokeWidth="2" strokeDasharray="8 6" />
                <polyline points={AZAR.map(r => `${sx(r.delta)},${sy(r.dif)}`).join(' ')} fill="none" stroke="var(--sl-muted)" strokeWidth="1" strokeOpacity="0.6" />
                {AZAR.map((r, i) => enSuave.has(r.delta)
                    ? <circle key={i} cx={sx(r.delta)} cy={sy(r.dif)} r="7" fill="var(--a3-valido)" />
                    : <circle key={i} cx={sx(r.delta)} cy={sy(r.dif)} r="6.5" fill="var(--sl-bg)" stroke="var(--a3-pluma)" strokeWidth="2" />)}
            </g>
            <text x={xEt} y={yEt} transform={`rotate(${ang} ${xEt} ${yEt})`} style={{ ...eje, fontWeight: 600, fill: 'var(--a3-agua)' }}>pendiente 2 (δ²)</text>
            <g transform={`translate(${W - R - 300}, ${H - B - 112})`} style={{ ...eje, fontSize: 15 }}>
                <circle cx="7" cy="-5" r="7" fill="var(--a3-valido)" />
                <text x="22" y="0" style={{ fill: 'var(--sl-text)' }}>δ ≤ {AN.suave[0].delta}: Ĵ suave, pendiente {AN.ajuste.toFixed(2)}</text>
                <circle cx="7" cy="27" r="6.5" fill="var(--sl-bg)" stroke="var(--a3-pluma)" strokeWidth="2" />
                <text x="22" y="32" style={{ fill: 'var(--sl-text)' }}>δ ≥ {dFuera}: el pozo se mueve</text>
                <text x="22" y="51" style={{ fill: 'var(--sl-text)' }}>≥ {fmtDz(dFuera)} y Ĵ ondula con la malla</text>
                <text x="22" y="70" style={{ fill: 'var(--sl-text)' }}>del eje (1 m): no sigue δ²</text>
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
    const eq2 = A0 !== null ? `${eqAdj}=${texE(A0)}` : eqAdj;
    const S0 = AN && AN.suave.length ? AN.suave[0] : null;
    const OTRAS = ['zp', 'grad'].map(k => [k, porDir(k)]).filter(([, f]) => f.length);
    return (
        <SlideLayout title="Verificación del gradiente: ¿el adjunto da la derivada de Ĵ?" theme={theme}>
            <div style={{ display: 'grid', gridTemplateColumns: '600px minmax(0, 1fr)', columnGap: 36, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <Paso n="1" titulo="Diferencia finita centrada en una dirección al azar"
                          sub={<><InlineMath math="d" />: dirección al azar de los 73 controles (72 caudales y <InlineMath math="z_p" />); dos simulaciones por δ</>}>
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eqFD} compacta /></div>
                    </Paso>
                    <Paso n="2" titulo="Proyección del gradiente adjunto en la misma dirección"
                          sub={<>un directo y un adjunto dan <InlineMath math="\nabla\hat J(u^0)" /> completo; sirve para todos los δ</>}>
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eq2} compacta /></div>
                    </Paso>
                    <Paso n="3" titulo="Se restan: si el adjunto está bien, el error es de orden 2"
                          sub="en log-log, δ² es una recta de pendiente 2">
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eqErr} compacta /></div>
                        <p style={{ margin: '12px 0 0', padding: '4px 0 4px 14px', borderLeft: '4px solid var(--a3-valido)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                            {!S0 ? <>Pendiente: el barrido en δ.</>
                                : <>Con δ ≤ {S0.delta}, <InlineMath math="e" /> cae con pendiente {AN.ajuste.toFixed(2)} hasta {fmtE(ULT.dif)}: el adjunto da la
                                    derivada del <InlineMath math="\hat J" /> discreto. Si el gradiente tuviera un error, <InlineMath math="e" /> se quedaría en ese
                                    error en vez de seguir bajando.</>}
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
                <h4>2. Por qué el error es de orden 2</h4>
                <p>
                    Se fija una dirección <InlineMath math="d\in\mathbb R^{73}" /> y se desarrolla <InlineMath math="\hat J" /> a ambos lados de{' '}
                    <InlineMath math="u^0" />:
                </p>
                <BlockMath math={String.raw`\hat J(u^0\pm\delta d)=\hat J(u^0)\pm\delta\,\hat J'(u^0;d)+\tfrac{\delta^2}{2}\,\hat J''(u^0;d,d)\pm\tfrac{\delta^3}{6}\,\hat J'''(u^0;d,d,d)+O(\delta^4).`} />
                <p>
                    Al restar las dos, los términos pares (<InlineMath math="\hat J(u^0)" /> y el de δ²) se cancelan; al dividir entre 2δ queda
                </p>
                <BlockMath math={String.raw`D_\delta=\hat J'(u^0;d)+\tfrac{\delta^2}{6}\,\hat J'''(u^0;d,d,d)+O(\delta^4),\qquad D_\delta-A=\big(\hat J'(u^0;d)-A\big)+\tfrac{\delta^2}{6}\,\hat J'''+O(\delta^4).`} />
                <p>
                    Si el adjunto es exacto, <InlineMath math="A=\hat J'(u^0;d)" />, el paréntesis vale cero y{' '}
                    <InlineMath math="e(\delta)\approx\tfrac{\delta^2}{6}|\hat J'''|" />: al dividir δ entre 10, <InlineMath math="e" /> se divide entre 100, y en
                    log-log es una recta de pendiente 2. Si <InlineMath math="A" /> tiene un error relativo ε, el paréntesis vale{' '}
                    <InlineMath math="\varepsilon|A|" /> y no depende de δ: en cuanto <InlineMath math="\tfrac{\delta^2}{6}|\hat J'''|" /> baja de ahí, la curva
                    se aplana en <InlineMath math="\varepsilon|A|" />. Por eso basta con ver que <InlineMath math="e" /> sigue bajando: el valor más pequeño que
                    alcanza acota el error del gradiente. La dirección ya está escalada por variable: <InlineMath math="d=s\odot\tilde d" />, con{' '}
                    <InlineMath math="\tilde d" /> unitaria al azar (semilla 42) y <InlineMath math="s=(Q_{\max},\dots,Q_{\max},100\ \mathrm m)" />, para que δ
                    mueva caudales y profundidad en la misma proporción (sin escalar, <InlineMath math="\delta=10^{-2}" /> movería <InlineMath math="z_p" /> un
                    centímetro). Cada δ cuesta dos simulaciones; el gradiente, una directa y una adjunta, una sola vez.
                </p>
                <h4>3. Qué se compara exactamente</h4>
                <p>
                    Un <b>número</b>, <InlineMath math="A=\sum_i\partial_i\hat J\,d_i" /> (un solo gradiente sirve para todas las direcciones), contra la pendiente
                    real de <InlineMath math="\hat J" /> a lo largo de <InlineMath math="d" />. La dirección al azar prueba una combinación de las 73 derivadas a la
                    vez: un error en cualquiera de ellas cambia <InlineMath math="A" />, salvo que su peso <InlineMath math="d_i" /> sea casi nulo.
                </p>
                <h4>4. Resultado (configuración real, dirección al azar)</h4>
                <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', margin: '4px 0 8px' }}>
                    <thead><tr>{[<>δ</>, <>|Δz<sub>p</sub>|</>, <>D<sub>δ</sub> − A</>, 'e/|A|', 'pendiente de e', 'e/δ²'].map((h, k) => <th key={k} style={{ textAlign: 'right', padding: '2px 10px', borderBottom: '1px solid var(--a3-filete)' }}>{h}</th>)}</tr></thead>
                    <tbody>{AZAR.map((r, i) => (
                        <tr key={r.delta}>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{r.delta}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtDz(r.delta)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{(r.fd - r.adjunto > 0 ? '+' : '−') + fmtE(r.dif)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtE(r.dif / Math.abs(r.adjunto))}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{AN && i < AN.pend.length ? AN.pend[i].toFixed(2) : ''}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtE(r.dif / r.delta ** 2)}</td>
                        </tr>))}</tbody>
                </table>
                <p>
                    La pendiente de cada fila es la de ese δ al siguiente. <InlineMath math="A" /> = {A0 !== null ? A0.toPrecision(8) : '—'}.
                </p>
                {S0 && <ul>
                    <li><b>δ ≤ {S0.delta} (<InlineMath math="z_p" /> se mueve ≤ {fmtDz(S0.delta)}): Ĵ suave.</b> Pendientes entre vecinos{' '}
                        {AN.pendSuave.map(x => x.toFixed(2)).join(', ')}; ajuste por mínimos cuadrados {AN.ajuste.toFixed(2)}. El cociente{' '}
                        <InlineMath math="e/\delta^2" /> se queda en {fmtE(Math.min(...AN.suave.map(r => r.dif / r.delta ** 2)))}–{fmtE(Math.max(...AN.suave.map(r => r.dif / r.delta ** 2)))}{' '}
                        (es <InlineMath math="|\hat J'''|/6" />) y el signo de <InlineMath math="D_\delta-A" /> no cambia: es el término δ² y nada más. Con el δ
                        menor, <InlineMath math="e" /> = {fmtE(ULT.dif)}, es decir {fmtE(ULT.dif / Math.abs(ULT.adjunto))} de <InlineMath math="A" />: un error
                        relativo del gradiente mayor que ese ya habría aplanado la curva.</li>
                    <li><b>δ ≥ 0.1 (z_p se mueve ≥ 1.4 m): e se estanca en 1.25·10⁻⁵</b> (10⁻³ relativo). El cociente compara puntos separados por varias
                        celdas del eje y mide la pendiente promedio de <InlineMath math="\hat J" />, que no ve la ondulación de malla de{' '}
                        <InlineMath math="\hat J(z_p)" /> (el pozo pasa de un nodo a otro; con la carga en P2 es 11 veces menor que con P1, pero sigue ahí); el
                        adjunto da la pendiente local, que sí la incluye. La pendiente de <InlineMath math="J_m" /> en <InlineMath math="z_p" /> oscila
                        ±1.3·10⁻⁵ por metro (barrido del 27-nov). Por eso esos puntos quedan <i>por debajo</i> de la recta δ²: no es un error que crezca, es
                        otra cosa que se mide.</li>
                    <li><b>10⁻² ≤ δ ≤ 3·10⁻²: transición.</b> <InlineMath math="D_\delta-A" /> cambia de signo entre 10⁻² y 3·10⁻³, así que su valor absoluto
                        cae de golpe cerca del cruce y las pendientes entre vecinos no miden nada (el 2.02 entre 3·10⁻² y 10⁻² es casual).</li>
                </ul>}
                <h4>5. Criterio para dar el adjunto por correcto</h4>
                <p>
                    Dos condiciones: (i) <InlineMath math="e" /> cae con pendiente 2 en el tramo en que <InlineMath math="\hat J" /> es suave; (ii) el valor más
                    pequeño que alcanza, {ULT ? fmtE(ULT.dif / Math.abs(ULT.adjunto)) : '—'} de <InlineMath math="A" />, es mucho menor que la tolerancia con la que
                    el optimizador usa el gradiente: <InlineMath math="\chi<10^{-4}" />. En el término de calidad solo, <InlineMath math="J_m" /> (el resto del
                    funcional es analítico), el error relativo baja igual: {ULT && ULT.err_J1 !== undefined ? `${fmtE(ULT.err_J1)} con el δ menor` : 'pendiente'}.
                    El recorte <InlineMath math="C\ge0" /> no interviene: sin él, <InlineMath math="\hat J" /> es idéntico en 8 cifras (diagnóstico del 27-nov).
                </p>
                <h4>6. Otras direcciones</h4>
                <p>
                    {OTRAS.length ? OTRAS.map(([k, f]) => {
                        const p = f.slice(1).map((r, i) => Math.log10(f[i].dif / r.dif) / Math.log10(f[i].delta / r.delta));
                        return <React.Fragment key={k}>
                            <b>{NOMBRE[k] || k}</b>: {f.map(r => `δ = ${r.delta}: e = ${fmtE(r.dif)}`).join('; ')}
                            {p.length ? ` (pendientes entre vecinos ${p.map(x => x.toFixed(2)).join(', ')})` : ''}.{' '}
                        </React.Fragment>;
                    }) : 'Pendiente.'}
                    En la dirección «solo <InlineMath math="z_p" />» δ mueve <InlineMath math="|\Delta z_p|=100\,\delta" /> m, siete veces más que la dirección al
                    azar, así que la pendiente 2 aparece solo por debajo de δ = 10⁻⁴ (1 cm); con 3·10⁻⁵, <InlineMath math="e" /> ={' '}
                    {(() => { const f = porDir('zp'); return f.length ? fmtE(f[f.length - 1].dif / Math.abs(f[f.length - 1].adjunto)) : '—'; })()} de{' '}
                    <InlineMath math="A" />. En −∇Ĵ (componente <InlineMath math="z_p" /> 0.63 de <InlineMath math="\tilde d" />:{' '}
                    <InlineMath math="|\Delta z_p|=63\,\delta" /> m) solo hay dos pasos, los dos todavía en la transición.
                </p>
                <h4>Cómo contarlo en la defensa</h4>
                <p>
                    Tres frases. (1) «Se calcula la diferencia finita centrada de <InlineMath math="\hat J" /> en una dirección al azar y la proyección del
                    gradiente adjunto en esa dirección, y se restan.» (2) «Si el gradiente está bien, la diferencia es el error de truncamiento del cociente
                    centrado, de orden δ²: en log-log, una recta de pendiente 2; medimos {AN && AN.suave.length ? AN.ajuste.toFixed(2) : '—'}.» (3) «Si el
                    gradiente tuviera un error, la curva se aplanaría en ese error; sigue bajando hasta {ULT ? fmtE(ULT.dif / Math.abs(ULT.adjunto)) : '—'}{' '}
                    relativo.» Si preguntan por los puntos de δ grande: el pozo se mueve más de una celda de la malla del eje y{' '}
                    <InlineMath math="\hat J(z_p)" /> ondula con la malla; el cociente promedia esa ondulación y el adjunto no. No es un error del adjunto: si lo
                    fuera, aparecería también con δ pequeño.
                </p>
                <h4>7. Limitaciones de esta verificación</h4>
                <ul>
                    <li>Comprueba la derivada del <InlineMath math="\hat J" /> <b>discreto</b>: que el código deriva bien lo que calcula. No dice nada de la
                        distancia entre el <InlineMath math="\hat J" /> discreto y el continuo (error de malla y de paso de tiempo), ni de si el modelo es el
                        correcto.</li>
                    <li>Es <b>local</b> (en <InlineMath math="u^0" />) y <b>direccional</b>: tres direcciones no son 73. Una derivada mal calculada que sea
                        pequeña en esas direcciones pasaría; por eso una de ellas es la que usa el optimizador y otra aísla <InlineMath math="z_p" />.</li>
                    <li>Supone <InlineMath math="\hat J" /> suave entre <InlineMath math="u^0-\delta d" /> y <InlineMath math="u^0+\delta d" />: la dependencia de
                        la malla en <InlineMath math="z_p" /> la rompe en cuanto el pozo se mueve decímetros, y por eso solo cuentan los δ pequeños.</li>
                    <li>Dice si <InlineMath math="\nabla\hat J" /> es correcto, no si es <b>útil</b>: un gradiente exacto de un funcional mal escalado sigue
                        dando una optimización lenta.</li>
                </ul>
                <h4>Prueba corta y configuración real</h4>
                <p>
                    Prueba corta: 3 pasos de 10 h, <InlineMath math="C_0\equiv1" />, dos regiones inmóviles y malla gruesa; cuatro direcciones (−∇Ĵ, Q
                    uniforme, Q al azar y (Q, z_p) al azar); sirve para depurar porque cada evaluación tarda segundos. Configuración real: la de la
                    optimización en el control inicial, con la carga en P2; <InlineMath math="\hat J(u^0)" /> = {AZAR.length && AZAR[0].J0 !== undefined ? AZAR[0].J0.toFixed(10) : '—'}.
                </p>
            </Notas>
        </SlideLayout>
    );
}

A3R09.ecuaciones = [];
