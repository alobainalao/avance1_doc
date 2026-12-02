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
// Revisión del 2-dic (pedido del usuario: «el análisis de la 17 quedaría mejor en otro valor de z_p y promediando los resultados
// para 10 direcciones aleatorias»; eligió el óptimo de R1, s = 100 m para z_p y los mismos 8 δ): la gráfica pasa al óptimo û de R1
// con 10 direcciones al azar (semillas 42…51; BLOQUE.verificacion_optimo, data/output/_logs_malla_conos/cola_verif_optimo.py).
// Promediar e entre direcciones no sirve (su constante va de 1.6·10⁻⁴ a 0.85): se promedian las pendientes. La prueba en u⁰
// (una dirección, z_p = −600 m) queda en las notas. Respaldo de la versión anterior: git 60f8c7f.
const REAL = BLOQUE.verificacion || [];
const porDir = dir => REAL.filter(r => r.direccion === dir).sort((a, b) => b.delta - a.delta)
    .map(r => ({ ...r, dif: Math.abs(r.fd - r.adjunto) }));
const AZAR = porDir('azar');
const NOMBRE = { '-grad': '−∇Ĵ', grad: '−∇Ĵ', azar: 'al azar', zp: 'z_p sola' };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fz = (z, d = 1) => z.toFixed(d).replace('-', '−');
const fmtE = v => {
    let e = Math.floor(Math.log10(v));
    if (Number((v / 10 ** e).toFixed(1)) >= 10) e += 1;              // 9.99·10⁻⁵ → 1.0·10⁻⁴, no 10.0·10⁻⁵
    return `${(v / 10 ** e).toFixed(1)}·10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(c => SUP[c]).join('')}`;
};

const eqFD = String.raw`D_\delta=\frac{\hat J(\hat u+\delta d)-\hat J(\hat u-\delta d)}{2\delta}`;
const eqAdj = String.raw`A=\nabla\hat J(\hat u)\cdot d=\sum_{i=1}^{73}\frac{\partial\hat J}{\partial u_i}(\hat u)\,d_i`;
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

// En el óptimo, cada punto (dirección, δ) es «suave» si el pozo se mueve ≤ DZ_MAX (la ondulación de Ĵ(z_p) con la malla del eje
// rompe δ² entre 5 y 30 cm en las 10 direcciones) y e supera 10 veces el ruido de la simulación, ν/δ con ν = 6·10⁻¹³ (el piso que se
// ve con δ = 10⁻⁴ en las direcciones de constante pequeña, ≈ 10⁻¹² en Ĵ); si no, «malla» o «ruido». Pendiente de cada dirección:
// mínimos cuadrados en log-log sobre sus puntos suaves; C, media geométrica de e/δ²; K = C/|d_z|³ (d_z: metros de z_p por unidad de δ).
const NU = 6e-13, DZ_MAX = 0.05;
const DIRS = [...new Set((BLOQUE.verificacion_optimo || []).map(r => r.semilla))].sort((a, b) => a - b).map(sem => {
    const f = BLOQUE.verificacion_optimo.filter(r => r.semilla === sem).sort((a, b) => a.delta - b.delta).map(r => {
        const dif = Math.abs(r.fd - r.adjunto), dzm = Math.abs(r.dz) * r.delta;
        return { ...r, dif, dzm, clase: dzm > DZ_MAX ? 'malla' : dif < 10 * NU / r.delta ? 'ruido' : 'suave' };
    });
    const su = f.filter(r => r.clase === 'suave');
    const x = su.map(r => Math.log10(r.delta)), y = su.map(r => Math.log10(r.dif));
    const mx = x.reduce((a, b) => a + b, 0) / x.length, my = y.reduce((a, b) => a + b, 0) / y.length;
    const pend = su.length >= 2 ? x.reduce((s, xi, i) => s + (xi - mx) * (y[i] - my), 0) / x.reduce((s, xi) => s + (xi - mx) ** 2, 0) : null;
    const C = su.length ? 10 ** (y.reduce((s, yi, i) => s + yi - 2 * x[i], 0) / y.length) : null;
    return { sem, dz: f[0].dz, A: f[0].adjunto, f, su, pend, C, K: C !== null ? C / Math.abs(f[0].dz) ** 3 : null,
             emin: su.length ? Math.min(...su.map(r => r.dif)) : null };
});
const CON = DIRS.filter(d => d.pend !== null);
const media = v => v.reduce((a, b) => a + b, 0) / v.length;
const PEND = CON.length ? { m: media(CON.map(d => d.pend)), min: Math.min(...CON.map(d => d.pend)), max: Math.max(...CON.map(d => d.pend)),
                            sd: Math.sqrt(CON.reduce((s, d) => s + (d.pend - media(CON.map(c => c.pend))) ** 2, 0) / Math.max(CON.length - 1, 1)) } : null;
const KM = CON.length ? media(CON.map(d => d.K)) : null;
const ZP_OPT = BLOQUE.terminos && BLOQUE.terminos.optimo ? BLOQUE.terminos.optimo.x[BLOQUE.terminos.optimo.x.length - 1] : null;

// e(δ) frente a δ en log-log, una línea fina por dirección; puntos llenos en el tramo suave, huecos naranjas donde el pozo se
// mueve más de DZ_MAX y grises bajo el ruido; en cada dirección, su recta C·δ² (pendiente 2) sobre su tramo suave
function GraficaOpt() {
    const W = 600, H = 600, L = 72, R = 24, T = 12, B = 58;
    if (!CON.length) return <p style={{ color: 'var(--a3-pluma)', fontFamily: 'var(--a3-sans)' }}>Pendiente: verificación en el óptimo.</p>;
    const todos = DIRS.flatMap(d => d.f);
    const lx0 = Math.floor(Math.log10(Math.min(...todos.map(r => r.delta)))), lx1 = Math.ceil(Math.log10(Math.max(...todos.map(r => r.delta))) + 0.01);
    const ly0 = Math.floor(Math.log10(Math.min(...todos.map(r => r.dif))) - 0.2), ly1 = Math.ceil(Math.log10(Math.max(...todos.map(r => r.dif))) + 0.2);
    const pw = W - L - R, ph = H - T - B;
    const sx = d => L + pw * (Math.log10(d) - lx0) / (lx1 - lx0);
    const sy = e => T + ph * (ly1 - Math.log10(e)) / (ly1 - ly0);
    const ang = -Math.atan(2 * (ph / (ly1 - ly0)) / (pw / (lx1 - lx0))) * 180 / Math.PI;
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 17, fill: 'var(--sl-muted)' };
    const pot = k => <>10<tspan dy="-8" fontSize="12">{k}</tspan></>;
    const mayor = CON.reduce((a, d) => (d.C > a.C ? d : a));            // la de constante mayor lleva el rótulo «pendiente 2»
    const dEt = mayor.su[0].delta * 1.6, xEt = sx(dEt), yEt = sy(mayor.C * dEt ** 2) - 12;
    const punto = (r, k) => r.clase === 'suave' ? <circle key={k} cx={sx(r.delta)} cy={sy(r.dif)} r="5.5" fill="var(--a3-valido)" />
        : <circle key={k} cx={sx(r.delta)} cy={sy(r.dif)} r="5" fill="var(--sl-bg)" strokeWidth="1.8"
                  stroke={r.clase === 'malla' ? 'var(--a3-pluma)' : 'var(--sl-muted)'} />;
    const xl = sx(10 ** (lx0 + 1.75)), yl = sy(10 ** (ly0 + 2.6));
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            <defs><clipPath id="a3r09-opt"><rect x={L} y={T} width={pw} height={ph} /></clipPath></defs>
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
            <g clipPath="url(#a3r09-opt)">
                {DIRS.map(d => <polyline key={`l${d.sem}`} points={d.f.map(r => `${sx(r.delta)},${sy(r.dif)}`).join(' ')} fill="none"
                                         stroke="var(--sl-muted)" strokeWidth="1" strokeOpacity="0.45" />)}
                {CON.map(d => {
                    const a = d.su[0].delta / 2.2, b = d.su[d.su.length - 1].delta * 2.2;
                    return <line key={`r${d.sem}`} x1={sx(a)} y1={sy(d.C * a * a)} x2={sx(b)} y2={sy(d.C * b * b)} stroke="var(--a3-agua)" strokeWidth="1.6" strokeDasharray="6 4" />;
                })}
                {DIRS.map(d => d.f.map((r, k) => punto(r, `${d.sem}-${k}`)))}
            </g>
            <text x={xEt} y={yEt} textAnchor="middle" transform={`rotate(${ang} ${xEt} ${yEt})`} style={{ ...eje, fontSize: 15, fontWeight: 600, fill: 'var(--a3-agua)' }}>pendiente 2</text>
            <g transform={`translate(${xl}, ${yl})`} style={{ ...eje, fontSize: 15 }}>
                <circle cx="6" cy="-5" r="5.5" fill="var(--a3-valido)" />
                <text x="20" y="0" style={{ fill: 'var(--sl-text)' }}>tramo suave: pendiente {PEND.m.toFixed(2)}</text>
                <text x="20" y="19" style={{ fill: 'var(--sl-text)' }}>({CON.length} direcciones: {PEND.min.toFixed(2)}–{PEND.max.toFixed(2)})</text>
                <circle cx="6" cy="40" r="5" fill="var(--sl-bg)" stroke="var(--a3-pluma)" strokeWidth="1.8" />
                <text x="20" y="45" style={{ fill: 'var(--sl-text)' }}>el pozo se mueve más de {Math.round(100 * DZ_MAX)} cm:</text>
                <text x="20" y="64" style={{ fill: 'var(--sl-text)' }}>Ĵ ondula con la malla del eje</text>
                <circle cx="6" cy="85" r="5" fill="var(--sl-bg)" stroke="var(--sl-muted)" strokeWidth="1.8" />
                <text x="20" y="90" style={{ fill: 'var(--sl-text)' }}>bajo el ruido de la simulación</text>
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
    const S0 = AN && AN.suave.length ? AN.suave[0] : null;
    const OTRAS = ['zp', 'grad'].map(k => [k, porDir(k)]).filter(([, f]) => f.length);
    return (
        <SlideLayout title="Verificación del gradiente: ¿el adjunto da la derivada de Ĵ?" theme={theme}>
            <div style={{ display: 'grid', gridTemplateColumns: '600px minmax(0, 1fr)', columnGap: 36, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <Paso n="1" titulo={`Diferencia finita centrada en ${DIRS.length || 10} direcciones al azar`}
                          sub={<>en el óptimo <InlineMath math="\hat u" /> de R1 (<InlineMath math="z_p" /> = {ZP_OPT !== null ? fz(ZP_OPT) : '—'} m); cada{' '}
                              <InlineMath math="d" /> mueve los 73 controles (72 caudales y <InlineMath math="z_p" />); dos simulaciones por δ</>}>
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eqFD} compacta /></div>
                    </Paso>
                    <Paso n="2" titulo="Proyección del gradiente adjunto en cada dirección"
                          sub={<>un directo y un adjunto dan <InlineMath math="\nabla\hat J(\hat u)" /> completo; sirve para todas las direcciones y todos los δ</>}>
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eqAdj} compacta /></div>
                    </Paso>
                    <Paso n="3" titulo="Se restan: si el adjunto está bien, el error es de orden 2"
                          sub="en log-log, δ² es una recta de pendiente 2">
                        <div style={{ '--a3-fs-ec-compacta': '24px' }}><Eq math={eqErr} compacta /></div>
                        <p style={{ margin: '12px 0 0', padding: '4px 0 4px 14px', borderLeft: '4px solid var(--a3-valido)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                            {!PEND ? <>Pendiente: la verificación en el óptimo.</>
                                : <>En las {CON.length} direcciones, mientras el pozo se mueve menos de {Math.round(100 * DZ_MAX)} cm, <InlineMath math="e" /> cae con
                                    pendiente {PEND.m.toFixed(2)} (entre {PEND.min.toFixed(2)} y {PEND.max.toFixed(2)}): el adjunto da la derivada del{' '}
                                    <InlineMath math="\hat J" /> discreto. Si el gradiente tuviera un error, <InlineMath math="e" /> se quedaría en ese error en vez
                                    de seguir bajando.</>}
                            <span className="a3-completa"> Verifica las derivadas, no el error de la malla ni del paso de tiempo.</span>
                        </p>
                    </Paso>
                </div>
                <GraficaOpt />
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
                <h4>4. Resultado en el óptimo de R1: {DIRS.length} direcciones al azar</h4>
                <p>
                    Punto: <InlineMath math="\hat u" />, el último iterado de R1 (176 iteraciones, <InlineMath math="\chi<10^{-4}" />; <InlineMath math="z_p" /> ={' '}
                    {ZP_OPT !== null ? fz(ZP_OPT) : '—'} m, ningún caudal en sus cotas). <InlineMath math="\nabla\hat J(\hat u)" />: un directo y un adjunto
                    (<code>simplificada_h2/optimo_adj.npz</code>). Direcciones <InlineMath math="d=s\odot\tilde d_j" />, <InlineMath math="\tilde d_j" /> unitaria al
                    azar con semillas 42…51 (la 42 es la de la primera prueba) y la misma <InlineMath math="s" />; los mismos 8 δ, de 0.3 a 10⁻⁴: 160
                    simulaciones directas (2-dic, 23:35–4:31; <code>_logs_malla_conos/cola_verif_optimo.py</code>). <InlineMath math="d_z" /> son los metros que
                    se mueve <InlineMath math="z_p" /> por unidad de δ en cada dirección.
                </p>
                <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', margin: '4px 0 8px' }}>
                    <thead><tr>{['semilla', <><i>d<sub>z</sub></i> [m]</>, 'A', 'δ del tramo suave', 'pendiente', <>C = e/δ²</>, <>C/|d<sub>z</sub>|³</>, <>e mín.</>].map((h, k) =>
                        <th key={k} style={{ textAlign: 'right', padding: '2px 6px', borderBottom: '1px solid var(--a3-filete)' }}>{h}</th>)}</tr></thead>
                    <tbody>{DIRS.map(d => (
                        <tr key={d.sem}>
                            <td style={{ textAlign: 'right', padding: '1px 6px' }}>{d.sem}</td>
                            <td style={{ textAlign: 'right', padding: '1px 6px' }}>{fz(d.dz)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 6px' }}>{(d.A < 0 ? '−' : '') + fmtE(Math.abs(d.A))}</td>
                            <td style={{ textAlign: 'right', padding: '1px 6px', whiteSpace: 'nowrap' }}>{d.su.length ? `${d.su[0].delta}–${d.su[d.su.length - 1].delta}` : '—'}</td>
                            <td style={{ textAlign: 'right', padding: '1px 6px' }}>{d.pend !== null ? d.pend.toFixed(2) : '—'}</td>
                            <td style={{ textAlign: 'right', padding: '1px 6px' }}>{d.C !== null ? fmtE(d.C) : '—'}</td>
                            <td style={{ textAlign: 'right', padding: '1px 6px' }}>{d.K !== null ? fmtE(d.K) : '—'}</td>
                            <td style={{ textAlign: 'right', padding: '1px 6px' }}>{d.emin !== null ? fmtE(d.emin) : '—'}</td>
                        </tr>))}</tbody>
                </table>
                <p>
                    Tramo suave de cada dirección: los δ con los que el pozo se mueve ≤ {Math.round(100 * DZ_MAX)} cm y{' '}
                    <InlineMath math="e" /> supera 10 veces el ruido de la simulación (<InlineMath math="\nu/\delta" />, <InlineMath math="\nu=6\cdot10^{-13}" />).
                    Pendiente: mínimos cuadrados en log-log sobre esos puntos; <InlineMath math="C" />: media geométrica de <InlineMath math="e/\delta^2" />.
                </p>
                {PEND && <ul>
                    <li><b>Pendiente {PEND.m.toFixed(3)} ± {PEND.sd.toFixed(3)}</b> (media y desviación de las {CON.length}; entre {PEND.min.toFixed(2)} y{' '}
                        {PEND.max.toFixed(2)}). No depende de la regla: con el corte en 4, 5 o 6 cm y <InlineMath math="\nu" /> entre 3·10⁻¹³ y 10⁻¹², la media
                        queda entre 2.006 y 2.013.</li>
                    <li><b>Se promedian las pendientes, no los errores.</b> La constante <InlineMath math="C" /> va de {fmtE(Math.min(...CON.map(d => d.C)))} a{' '}
                        {fmtE(Math.max(...CON.map(d => d.C)))} y cada dirección se quiebra en un δ distinto, así que la media de <InlineMath math="e" /> entre
                        direcciones no es una recta (sus pendientes entre vecinos van de 0.3 a 2.0) aunque cada dirección sí lo sea.</li>
                    <li><b>La constante es la tercera derivada en <InlineMath math="z_p" />.</b> <InlineMath math="C/|d_z|^3" /> vale lo mismo en las {CON.length}{' '}
                        ({fmtE(Math.min(...CON.map(d => d.K)))}–{fmtE(Math.max(...CON.map(d => d.K)))}), aunque <InlineMath math="C" /> cambie 5000 veces:{' '}
                        <InlineMath math="C=\tfrac16|\partial^3_{z_p}\hat J|\,|d_z|^3" /> con <InlineMath math="|\partial^3_{z_p}\hat J|" /> ≈ {fmtE(6 * KM)} m⁻³. Los
                        caudales no aportan nada visible al término δ². Para una <InlineMath math="\hat J(z_p)" /> suave, con{' '}
                        <InlineMath math="\hat J''\approx3\cdot10^{-6}" /> m⁻² (barrido de la serie 34), esa tercera derivada es cientos de veces demasiado grande: es
                        la ondulación de <InlineMath math="\hat J(z_p)" /> con la malla del eje (en <InlineMath math="u^0" /> salió 2.6·10⁻⁴ m⁻³).</li>
                    <li><b>El quiebre sigue al pozo, no a δ.</b> Cada dirección sigue δ² mientras el pozo se mueve hasta 3–9 cm y se separa antes de 9–30 cm;
                        en δ eso va de 0.003 (<InlineMath math="d_z" /> = 20 m) a 0.03–0.1 (<InlineMath math="d_z" /> = 1–3 m). Encaja con una ondulación de
                        periodo ≈ 0.5 m: el cociente deja de ver la pendiente local cuando el desplazamiento llega a ≈ periodo/2π ≈ 7 cm.</li>
                    <li><b>El piso del ruido.</b> Con δ = 10⁻⁴ (y 3·10⁻⁴ en las direcciones de <InlineMath math="C" /> pequeña) <InlineMath math="e" /> se separa de{' '}
                        <InlineMath math="C\delta^2" /> como <InlineMath math="\nu/\delta" />: el ruido de la simulación, ≈ 10⁻¹² en{' '}
                        <InlineMath math="\hat J" /> = 0.446. Es la rama izquierda de la V de toda prueba de Taylor; en <InlineMath math="u^0" /> era unas 50 veces
                        menor y no se veía.</li>
                    <li><b>Cota del error del gradiente.</b> En cada dirección el error de <InlineMath math="A" /> no puede pasar del menor <InlineMath math="e" />{' '}
                        de su tramo suave: entre {fmtE(Math.min(...CON.map(d => d.emin)))} y {fmtE(Math.max(...CON.map(d => d.emin)))}, frente a{' '}
                        <InlineMath math="|A|" /> entre {fmtE(Math.min(...DIRS.map(d => Math.abs(d.A))))} y {fmtE(Math.max(...DIRS.map(d => Math.abs(d.A))))}.
                        Separando términos, <InlineMath math="J_{\rm inst}+J_{\rm op}" /> (fórmulas cerradas) da <InlineMath math="e/\delta^2" /> constante en cada
                        dirección: el quiebre y el ruido son de <InlineMath math="J_m" />.</li>
                </ul>}
                <h4>5. Criterio para dar el adjunto por correcto</h4>
                <p>
                    Dos condiciones: (i) en las {CON.length} direcciones <InlineMath math="e" /> cae con pendiente 2 en el tramo en que{' '}
                    <InlineMath math="\hat J" /> es suave; (ii) el menor <InlineMath math="e" /> de cada una (≤ {CON.length ? fmtE(Math.max(...CON.map(d => d.emin))) : '—'})
                    es mucho menor que la tolerancia con la que el optimizador usa el gradiente, <InlineMath math="\chi<10^{-4}" />. El recorte{' '}
                    <InlineMath math="C\ge0" /> no interviene: sin él, <InlineMath math="\hat J" /> es idéntico en 8 cifras (diagnóstico del 27-nov).
                </p>
                <h4>6. La primera prueba: control inicial u⁰ (z<sub>p</sub> = −600 m), una dirección</h4>
                <p>
                    La lámina mostró esta prueba hasta el 1-dic: la dirección al azar de semilla 42 en <InlineMath math="u^0" />, con{' '}
                    <InlineMath math="|\Delta z_p|=13.56\,\delta" /> m.
                </p>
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
                    Tres frases. (1) «En el óptimo, en {DIRS.length} direcciones al azar, se calcula la diferencia finita centrada de{' '}
                    <InlineMath math="\hat J" /> y la proyección del gradiente adjunto, y se restan.» (2) «Si el gradiente está bien, la diferencia es el error de
                    truncamiento del cociente centrado, de orden δ²: en log-log, rectas de pendiente 2; en las {CON.length} medimos{' '}
                    {PEND ? `${PEND.m.toFixed(2)}, entre ${PEND.min.toFixed(2)} y ${PEND.max.toFixed(2)}` : '—'}.» (3) «Si el gradiente tuviera un error, las
                    curvas se aplanarían en él; siguen bajando hasta que las frena el ruido de la simulación.» Si preguntan por los puntos naranjas: el pozo
                    se mueve más de unos 5 cm y <InlineMath math="\hat J(z_p)" /> ondula con la malla del eje; en las {CON.length} direcciones el quiebre
                    llega al mismo desplazamiento del pozo y no al mismo δ, y la constante de cada recta es la de la tercera derivada en{' '}
                    <InlineMath math="z_p" />: es la malla, no el adjunto.
                </p>
                <h4>7. Limitaciones de esta verificación</h4>
                <ul>
                    <li>Comprueba la derivada del <InlineMath math="\hat J" /> <b>discreto</b>: que el código deriva bien lo que calcula. No dice nada de la
                        distancia entre el <InlineMath math="\hat J" /> discreto y el continuo (error de malla y de paso de tiempo), ni de si el modelo es el
                        correcto.</li>
                    <li>Es <b>local</b> (en <InlineMath math="\hat u" />, y antes en <InlineMath math="u^0" />) y <b>direccional</b>: {DIRS.length} direcciones al
                        azar no son 73, pero cada una combina las 73 derivadas, así que un error en cualquiera de ellas tendría que tener peso casi nulo en
                        las {DIRS.length} a la vez para pasar. En <InlineMath math="u^0" /> se añadieron la dirección que usa el optimizador y la que aísla{' '}
                        <InlineMath math="z_p" />.</li>
                    <li>Supone <InlineMath math="\hat J" /> suave entre <InlineMath math="\hat u-\delta d" /> y <InlineMath math="\hat u+\delta d" />: la dependencia
                        de la malla en <InlineMath math="z_p" /> la rompe en cuanto el pozo se mueve unos centímetros, y por eso solo cuentan los δ con los que se
                        mueve menos de {Math.round(100 * DZ_MAX)} cm.</li>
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
