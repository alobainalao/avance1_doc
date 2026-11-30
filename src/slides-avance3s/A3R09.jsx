import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq } from '../slides-avance3/ui.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { BLOQUE } from './optimoBloque.js';

// Verificación del gradiente adjunto (versión simplificada). Revisión del 29-nov-2026 (pedido del usuario): tres pasos —(1) la
// proyección del gradiente adjunto en una dirección al azar, (2) ese valor se toma como verdadero y se sustituye en el cociente
// centrado, cuya diferencia con él es O(δ²), (3) el experimento: la diferencia frente a δ en escala log-log, que debe caer con
// pendiente 2—. La dirección d ya está escalada por variable (antes se escribía s⊙d; el usuario pidió quitar esa operación de
// la lámina): d = s⊙d̃, d̃ unitaria al azar (semilla 42), s = (Q_max, …, Q_max, 100 m). Datos: BLOQUE.verificacion de
// scripts/exportar_simplificada.py verificar inicial … azar δ (configuración de la optimización en el control inicial, serie 34,
// carga en P2): δ = 10⁻², 3·10⁻³ del 27-nov y el barrido 0.3 … 10⁻⁴ del 29-nov. La prueba corta y las direcciones −∇Ĵ y
// z_p quedan en las notas.
const REAL = BLOQUE.verificacion || [];
const AZAR = REAL.filter(r => r.direccion === 'azar').sort((a, b) => b.delta - a.delta)
    .map(r => ({ ...r, dif: Math.abs(r.fd - r.adjunto) }));
const NOMBRE = { '-grad': '−∇Ĵ', grad: '−∇Ĵ', azar: 'al azar', zp: 'z_p sola' };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fmtE = v => { const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(1)}·10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(c => SUP[c]).join('')}`; };
const texE = v => { const e = Math.floor(Math.log10(Math.abs(v))); return `${(v / 10 ** e).toFixed(4)}\\cdot10^{${e}}`; };

const eqAdj = String.raw`\nabla\hat J(u^0)\cdot d=\sum_{i=1}^{73}\frac{\partial\hat J}{\partial u_i}(u^0)\,d_i`;
const eqFD = String.raw`e(\delta)=\Big|\frac{\hat J(u^0+\delta d)-\hat J(u^0-\delta d)}{2\delta}-\nabla\hat J(u^0)\cdot d\Big|=O(\delta^2)`;

// pendiente de log e frente a log δ entre puntos consecutivos; régimen asintótico = el tramo final (δ pequeños) en que todas
// las pendientes están entre 1.5 y 2.5. Resultado del 29-nov: pendiente ≈ 2 para δ ≤ 10⁻³ (1.8, 2.0, 2.1); con δ mayores el
// cociente deja de seguir δ² (0.3 y 0.1 dan la misma diferencia), así que los dos pasos del 27-nov (10⁻² y 3·10⁻³) parecían un
// residuo fijo de ~10⁻⁴.
function analisis(f) {
    if (f.length < 3) return null;
    const pend = f.slice(1).map((r, i) => Math.log10(f[i].dif / r.dif) / Math.log10(f[i].delta / r.delta));
    let k = pend.length;
    while (k > 0 && pend[k - 1] > 1.5 && pend[k - 1] < 2.5) k--;
    const asin = f.slice(k);                                                  // δ del régimen asintótico (puede ser vacío)
    const pendAsin = asin.length > 1 ? Math.log10(asin[0].dif / asin[asin.length - 1].dif) / Math.log10(asin[0].delta / asin[asin.length - 1].delta) : null;
    return { pend, asin: asin.length > 1 ? asin : [], pendAsin, fuera: f.slice(0, k) };
}
const AN = analisis(AZAR);
// Cuánto mueve δ a z_p (30-nov-2026, pedido del usuario: cómo enfocar la diferencia de pendientes): d = s⊙d̃ con s_zp = 100 m y la
// componente z_p de d̃ (semilla 42, exportar_simplificada.py verificar) −0.1356, así que |Δz_p| = 13.56·δ m. La malla del eje del
// pozo es de 1 m (malla_conos_eje): con δ ≥ 0.1, z_p cruza más de una celda y el cociente promedia la ondulación de malla de Ĵ(z_p);
// con δ ≤ 10⁻³ se mueve ≤ 1.4 cm y Ĵ es suave en ese tramo. Entre ambos, D_δ − A cambia de signo (de − a + entre 10⁻² y 3·10⁻³).
const DZ_POR_DELTA = 100 * 0.13558;               // |Δz_p| [m] por unidad de δ
const DELTA_CELDA = 1 / DZ_POR_DELTA;             // δ con el que z_p se mueve 1 m (una celda del eje)
const fmtDz = d => { const m = d * DZ_POR_DELTA; return m >= 1 ? `${m.toFixed(1)} m` : m >= 0.01 ? `${(100 * m).toFixed(m >= 0.1 ? 0 : 1)} cm` : `${(1000 * m).toFixed(1)} mm`; };

// e(δ) en escala log-log, con la recta de pendiente 2 por el δ menor y la franja del régimen asintótico
function Grafica() {
    const W = 600, H = 410, L = 78, R = 16, T = 18, B = 70;
    if (!AZAR.length) return <p style={{ color: 'var(--a3-pluma)', fontFamily: 'var(--a3-sans)' }}>Pendiente: barrido en δ.</p>;
    const lx0 = Math.floor(Math.log10(Math.min(...AZAR.map(r => r.delta)))), lx1 = Math.ceil(Math.log10(Math.max(...AZAR.map(r => r.delta))) + 0.01);
    const ly = AZAR.map(r => Math.log10(r.dif));
    const ly0 = Math.floor(Math.min(...ly) - 0.3), ly1 = Math.ceil(Math.max(...ly) + 0.3);
    const sx = d => L + (W - L - R) * (Math.log10(d) - lx0) / (lx1 - lx0);
    const sy = e => T + (H - T - B) * (ly1 - Math.log10(e)) / (ly1 - ly0);
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 15, fill: 'var(--sl-muted)' };
    const r0 = AZAR[AZAR.length - 1], ref = d => r0.dif * (d / r0.delta) ** 2;   // por el δ menor
    const dRef1 = Math.min(10 ** lx1, r0.delta * Math.sqrt(10 ** ly1 / r0.dif));
    const asin = AN ? AN.asin : [];
    const pot = (k) => <>10<tspan dy="-7" fontSize="11">{k}</tspan></>;
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            <defs><clipPath id="a3r09-area"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath></defs>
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
            <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle" style={{ ...eje, fill: 'var(--sl-text)' }}>paso δ (debajo: cuánto se mueve z_p)</text>
            <text x={18} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 18 ${(T + H - B) / 2})`} style={{ ...eje, fill: 'var(--sl-text)' }}>e(δ)</text>
            <g clipPath="url(#a3r09-area)">
                {asin.length > 1 && <rect x={L} y={T} width={sx(asin[0].delta * 1.4) - L} height={H - T - B} fill="var(--a3-valido)" fillOpacity="0.08" />}
                <rect x={sx(DELTA_CELDA)} y={T} width={W - R - sx(DELTA_CELDA)} height={H - T - B} fill="var(--a3-pluma)" fillOpacity="0.07" />
                <line x1={sx(DELTA_CELDA)} x2={sx(DELTA_CELDA)} y1={T} y2={H - B} stroke="var(--a3-pluma)" strokeWidth="1.4" strokeDasharray="4 4" />
                <line x1={sx(r0.delta)} y1={sy(r0.dif)} x2={sx(dRef1)} y2={sy(ref(dRef1))} stroke="var(--a3-agua)" strokeWidth="2" strokeDasharray="7 5" />
                <polyline points={AZAR.map(r => `${sx(r.delta)},${sy(r.dif)}`).join(' ')} fill="none" stroke="var(--a3-valido)" strokeWidth="2" />
                {AZAR.map((r, i) => <circle key={i} cx={sx(r.delta)} cy={sy(r.dif)} r="6" fill={r.fd > r.adjunto ? 'var(--a3-valido)' : 'var(--sl-bg)'}
                                            stroke="var(--a3-valido)" strokeWidth="2" />)}
            </g>
            <text x={sx(Math.sqrt(r0.delta * dRef1))} y={sy(ref(Math.sqrt(r0.delta * dRef1))) - 12} textAnchor="end" style={{ ...eje, fill: 'var(--a3-agua)' }}>pendiente 2 (δ²)</text>
            {asin.length > 1 && <text x={L + 8} y={T + 20} style={{ ...eje, fill: 'var(--a3-valido)' }}>Ĵ suave: δ²</text>}
            <text x={W - R - 6} y={T + 20} textAnchor="end" style={{ ...eje, fill: 'var(--a3-pluma)' }}>promedia la malla</text>
            <text x={sx(DELTA_CELDA) - 6} y={H - B - 8} textAnchor="end" style={{ ...eje, fontSize: 13, fill: 'var(--a3-pluma)' }}>|Δz_p| = 1 m</text>
            {Array.from({ length: lx1 - lx0 }, (_, i) => lx0 + i).map(k => (
                <text key={`dz${k}`} x={sx(10 ** k)} y={H - B + 38} textAnchor="middle" style={{ ...eje, fontSize: 12 }}>{fmtDz(10 ** k)}</text>
            ))}
            <g transform={`translate(${L + 12}, ${T + 46})`} style={{ ...eje, fontSize: 13 }}>
                <circle cx="6" cy="-4" r="5" fill="var(--a3-valido)" stroke="var(--a3-valido)" strokeWidth="2" /><text x="16" y="0">D_δ &gt; A</text>
                <circle cx="96" cy="-4" r="5" fill="var(--sl-bg)" stroke="var(--a3-valido)" strokeWidth="2" /><text x="106" y="0">D_δ &lt; A</text>
            </g>
        </svg>
    );
}

// Cada paso es una fila: número y título a la izquierda, su contenido a todo lo ancho (29-nov: la ecuación del paso 2 quedaba
// cortada en la columna estrecha).
const Paso = ({ n, titulo, sub, children }) => (
    <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', alignSelf: 'center' }}>
        <span style={{ fontFamily: 'var(--a3-sans)', fontWeight: 700, color: 'var(--a3-agua)', fontSize: 'var(--a3-fs-seccion)' }}>{n}</span>
        <div style={{ minWidth: 0, lineHeight: 1.3 }}>
            <p style={{ margin: 0, fontFamily: 'var(--a3-sans)', fontWeight: 600, fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)' }}>{titulo}</p>
            <p style={{ margin: '2px 0 0', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)' }}>{sub}</p>
            {children}
        </div>
    </div>
);

export default function A3R09({ theme = 'dark' }) {
    const A0 = AZAR.length ? AZAR[0].adjunto : null;
    const eq1 = A0 !== null ? `${eqAdj}=${texE(A0)}` : eqAdj;
    return (
        <SlideLayout title="Verificación del gradiente: ¿el adjunto da la derivada de Ĵ?" theme={theme} justify="flex-start">
            <div style={{ display: 'grid', gridTemplateColumns: '330px minmax(0, 1fr)', columnGap: 24, rowGap: 4, alignItems: 'center' }}>
                <Paso n="1" titulo="Proyección del gradiente en una dirección al azar"
                      sub={<>un directo y un adjunto dan <InlineMath math="\nabla\hat J(u^0)" />; <InlineMath math="d" />: dirección al azar de los 73 controles</>} />
                <div style={{ '--a3-fs-ec-compacta': '25px' }}><Eq math={eq1} compacta /></div>
                <Paso n="2" titulo="Se toma como verdadera en el cociente centrado"
                      sub="si el adjunto es exacto, la diferencia es solo el truncamiento del cociente" />
                <div style={{ '--a3-fs-ec-compacta': '25px' }}><Eq math={eqFD} compacta /></div>
                <Paso n="3" titulo="Experimento: e(δ) frente a δ"
                      sub="dos simulaciones por δ; en log-log, δ² es una recta de pendiente 2">
                    <p style={{ margin: '12px 0 0', padding: '4px 0 4px 12px', borderLeft: '4px solid var(--a3-valido)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                {!AN ? <>Pendiente: el barrido en δ.</>
                    : AN.asin.length
                        ? <>Con δ ≤ {AN.asin[0].delta} (<InlineMath math="z_p" /> se mueve ≤ {fmtDz(AN.asin[0].delta)}), <InlineMath math="e" /> cae con pendiente{' '}
                            {AN.pendAsin.toFixed(1)}, hasta {fmtE(AN.asin[AN.asin.length - 1].err)} relativo: el adjunto es la derivada del{' '}
                            <InlineMath math="\hat J" /> discreto. Con δ ≥ 0.1, <InlineMath math="z_p" /> cruza más de una celda del eje (1 m) y el cociente
                            mide la pendiente promedio, no la local; en medio, <InlineMath math="D_\delta-A" /> cambia de signo.</>
                        : <>El barrido no muestra todavía un tramo de pendiente 2.</>}
                <span className="a3-completa"> Verifica las derivadas, no el error de la malla ni del paso de tiempo.</span>
            </p>
                </Paso>
                <div style={{ maxWidth: 600, width: '100%' }}><Grafica /></div>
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
                <h4>2. Qué se obtiene por diferencias finitas</h4>
                <p>
                    No un gradiente, sino una <b>derivada direccional</b>: se fija una dirección <InlineMath math="d\in\mathbb R^{73}" /> y se evalúa{' '}
                    <InlineMath math="\hat J" /> en dos puntos, <InlineMath math="u^0\pm\delta d" />. El cociente centrado
                </p>
                <BlockMath math={String.raw`D_\delta=\frac{\hat J(u^0+\delta d)-\hat J(u^0-\delta d)}{2\delta}=\hat J'(u^0;d)+\frac{\delta^2}{6}\hat J'''(u^0;d)+\dots`} />
                <p>
                    aproxima la pendiente de <InlineMath math="\hat J" /> a lo largo de <InlineMath math="d" /> con un error de truncamiento{' '}
                    <InlineMath math="O(\delta^2)" /> (los términos pares se cancelan). Cuesta dos simulaciones completas por cada δ. La dirección ya está
                    escalada por variable: <InlineMath math="d=s\odot\tilde d" />, con <InlineMath math="\tilde d" /> unitaria al azar (semilla 42) y{' '}
                    <InlineMath math="s=(Q_{\max},\dots,Q_{\max},100\ \mathrm m)" />, para que <InlineMath math="\delta" /> mueva caudales y profundidad en la
                    misma proporción (sin escalar, <InlineMath math="\delta=10^{-2}" /> movería <InlineMath math="z_p" /> un centímetro).
                </p>
                <h4>3. Qué se compara exactamente</h4>
                <p>
                    Dos <b>números</b>, no dos vectores: la proyección del gradiente adjunto,{' '}
                    <InlineMath math="A=\nabla\hat J(u^0)\cdot d=\sum_i\partial_i\hat J\,d_i" /> (un solo gradiente sirve para todas las direcciones), y{' '}
                    <InlineMath math="D_\delta" />. La dirección al azar prueba una combinación de las 73 derivadas a la vez.
                </p>
                <h4>4. Por qué la diferencia debe caer como δ²</h4>
                <p>
                    Si <InlineMath math="A" /> es la derivada exacta, <InlineMath math="e(\delta)=|D_\delta-A|" /> es solo el truncamiento,{' '}
                    <InlineMath math="\tfrac{\delta^2}{6}|\hat J'''|" />: en log-log, una recta de pendiente 2 (dividir δ entre 10 divide{' '}
                    <InlineMath math="e" /> entre 100). Un error del adjunto (un término olvidado, una transpuesta mal puesta, una condición de borde mal
                    derivada) <b>no depende de</b> δ: aparece como un piso horizontal. El redondeo crece como <InlineMath math="\varepsilon|\hat J|/\delta" />{' '}
                    (con <InlineMath math="\varepsilon" /> ~10⁻¹³–10⁻¹⁰, la precisión con que se calcula <InlineMath math="\hat J" />): solo importa con δ muy
                    pequeños. Por eso el experimento barre δ en varios órdenes de magnitud: de 0.3 a 10⁻⁴.
                </p>
                <h4>5. Qué significa que coincidan o difieran</h4>
                <ul>
                    <li><b>Coinciden y <InlineMath math="e" /> baja como <InlineMath math="\delta^2" /></b> (al pasar de 10⁻² a 3·10⁻³, unas 11 veces; de 3·10⁻³ a
                        10⁻³, unas 9): todo el desacuerdo es del cociente de diferencias; el adjunto es la derivada exacta en esa dirección.</li>
                    <li><b><InlineMath math="e" /> se estanca en un valor <InlineMath math="a" /></b> al reducir <InlineMath math="\delta" />: el adjunto se
                        aparta de la derivada en una fracción <InlineMath math="a" /> de la pendiente. Si <InlineMath math="a" /> es ~1, hay un error grueso
                        (signo, término olvidado); si es ~10⁻⁴, es un término pequeño mal derivado o una no diferenciabilidad del{' '}
                        <InlineMath math="\hat J" /> discreto (un recorte, un máximo).</li>
                    <li><b><InlineMath math="e" /> sube al reducir <InlineMath math="\delta" /></b>: domina el redondeo; se llegó al límite de la aritmética.</li>
                </ul>
                <h4>6. Criterio para dar el adjunto por correcto</h4>
                <p>
                    Dos condiciones: (i) en alguna dirección <InlineMath math="e" /> baja ≈ como <InlineMath math="\delta^2" /> hasta ~10⁻⁴ o menos (prueba
                    que la maquinaria entera —estado, adjunto, ensamblado de <InlineMath math="\nabla\hat J" />— es consistente); (ii) en todas las direcciones
                    probadas el residuo <InlineMath math="a" /> es mucho menor que la tolerancia con la que el optimizador usa el gradiente: aquí{' '}
                    <InlineMath math="\chi<10^{-4}" />, y un error relativo de 10⁻⁴ en <InlineMath math="\nabla\hat J" /> mueve χ en ese mismo orden solo cuando el
                    gradiente ya es pequeño. Resultado (configuración real, dirección al azar): {AZAR.length
                        ? AZAR.map(r => `δ = ${r.delta}: e = ${fmtE(r.dif)}`).join('; ')
                        : 'pendiente'}{AN ? `; pendiente entre puntos consecutivos ${AN.pend.map(x => x.toFixed(1)).join(', ')}` : ''}. Las otras dos direcciones
                    del 27-nov: {REAL.filter(r => r.direccion !== 'azar').sort((x, y) => x.direccion.localeCompare(y.direccion) || y.delta - x.delta)
                        .map(r => `${NOMBRE[r.direccion] || r.direccion} con δ = ${r.delta}: error relativo ${fmtE(r.err)}`).join('; ')}, medidas con δ ≥ 10⁻³
                    (en <InlineMath math="z_p" />, también con 10⁻⁴ y 3·10⁻⁵ el 30-nov). El barrido del 29-nov resolvió el «residuo de ~10⁻⁴» que se veía con δ = 10⁻² y 3·10⁻³: no es un error del adjunto, porque
                    con δ ≤ 10⁻³ la diferencia sigue bajando como δ². A escalas mayores el cociente mide otra cosa (ver «Los tres tramos de la
                    gráfica», abajo); el recorte <InlineMath math="C\ge0" /> no es la causa: sin él, <InlineMath math="\hat J" /> es idéntico en 8 cifras
                    (diagnóstico del 27-nov).
                </p>
                <h4>Los tres tramos de la gráfica (por qué la pendiente no es 2 en todo el rango)</h4>
                <p>
                    La pendiente depende de cuánto se mueve <InlineMath math="z_p" /> con cada δ: la dirección lleva la componente{' '}
                    <InlineMath math="s_{z}\tilde d_{z}=100\cdot(-0.136)" /> m, así que <InlineMath math="|\Delta z_p|=13.6\,\delta" /> m, y la malla del eje del
                    pozo es de 1 m. Los caudales se mueven a lo sumo <InlineMath math="0.063\,\delta" /> m²/s.
                </p>
                <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', margin: '4px 0 8px' }}>
                    <thead><tr>{['δ', '|Δz_p|', 'D_δ − A', 'pendiente hasta el siguiente'].map(h => <th key={h} style={{ textAlign: 'right', padding: '2px 10px', borderBottom: '1px solid var(--a3-filete)' }}>{h}</th>)}</tr></thead>
                    <tbody>{AZAR.map((r, i) => (
                        <tr key={r.delta}>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{r.delta}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{fmtDz(r.delta)}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{(r.fd - r.adjunto > 0 ? '+' : '−') + fmtE(Math.abs(r.fd - r.adjunto))}</td>
                            <td style={{ textAlign: 'right', padding: '1px 10px' }}>{AN && i < AN.pend.length ? AN.pend[i].toFixed(2) : ''}</td>
                        </tr>))}</tbody>
                </table>
                <ul>
                    <li><b>δ ≥ 0.1 (z_p se mueve ≥ 1.4 m): la diferencia se estanca.</b> <InlineMath math="D_{0.3}" /> y <InlineMath math="D_{0.1}" /> difieren en
                        1·10⁻⁷ (10⁻⁵ relativo): si <InlineMath math="\hat J" /> fuera suave a esa escala, el error de truncamiento con δ = 0.3 sería 9 veces el de 0.1. El
                        cociente compara puntos separados por varias celdas del eje y mide la pendiente promedio de <InlineMath math="\hat J" />, que no
                        ve la ondulación de malla de <InlineMath math="\hat J(z_p)" /> (el pozo pasa de un nodo a otro; con la carga en P2 es 11 veces menor
                        que con P1, pero sigue ahí); el adjunto da la pendiente local, que sí la incluye. La diferencia, 1.2·10⁻⁵ (10⁻³ relativo), cabe en la
                        amplitud de esa ondulación: la pendiente de <InlineMath math="J_m" /> en <InlineMath math="z_p" /> oscila ±1.3·10⁻⁵ por metro (barrido
                        del 27-nov), que por 13.6 m de la dirección da hasta ±1.8·10⁻⁴.</li>
                    <li><b>10⁻² ≤ δ ≤ 3·10⁻² (14 a 41 cm): transición.</b> <InlineMath math="D_\delta-A" /> pasa de negativo a positivo entre 10⁻² y 3·10⁻³, así
                        que su valor absoluto cae de golpe cerca del cruce y las pendientes entre puntos vecinos (0.35, 2.0, 0.18) no miden nada.</li>
                    <li><b>δ ≤ 3·10⁻³ (≤ 4 cm): el régimen asintótico.</b> Todo el movimiento queda dentro de una celda, donde <InlineMath math="\hat J" /> es
                        suave; <InlineMath math="e\approx0.1\,\delta^2" /> (es decir, <InlineMath math="|\hat J'''(u^0;d)|/6\approx0.1" />) con pendientes 1.8,
                        2.0 y 2.1. Es el único tramo en que la prueba dice algo del adjunto, y lo dice bien.</li>
                </ul>
                <p>
                    Comprobación: en la dirección «solo <InlineMath math="z_p" />» (sin escalar los caudales, <InlineMath math="|\Delta z_p|=100\,\delta" /> m) los δ del
                    27-nov (10⁻³ a 10⁻²: de 10 cm a 1 m) caen en la transición, y su error relativo (7.8·10⁻⁵, 9.0·10⁻⁴ y 2.0·10⁻³) no sigue δ² en todo el tramo.{' '}
                    {REAL.some(r => r.direccion === 'zp' && r.delta < 0.0005)
                        ? (() => {
                            const zp = REAL.filter(r => r.direccion === 'zp').sort((x, y) => y.delta - x.delta);
                            const [a, b] = zp.slice(-2), pend = Math.log10(a.err / b.err) / Math.log10(a.delta / b.delta);
                            return <>Con δ más pequeños (30-nov): {zp.map(r => `δ = ${r.delta} (${(100 * r.delta * 100).toPrecision(2)} cm): ${fmtE(r.err)}`).join('; ')}.
                                De {(100 * a.delta * 100).toPrecision(2)} cm a {(100 * b.delta * 100).toPrecision(2)} cm la pendiente es {pend.toFixed(2)}: el régimen δ²
                                aparece también en esta dirección cuando el pozo se mueve unos milímetros. Dentro de una celda <InlineMath math="\hat J" /> es suave,
                                pero su curvatura cambia en centímetros, así que el δ² exige pasos de esa escala.</>;
                        })()
                        : <>Pendiente: la misma dirección con δ = 10⁻⁴ y 3·10⁻⁵ (1 cm y 3 mm), que debe dar pendiente 2 si esta explicación es la correcta.</>}
                </p>
                <h4>Cómo contarlo en la defensa</h4>
                <p>
                    Tres frases. (1) «El adjunto da un número, la derivada en una dirección al azar; las diferencias finitas dan el mismo número con un
                    error de truncamiento que debe caer como δ².» (2) «Cae como δ² mientras la perturbación es pequeña frente a la malla: con δ ≤ 3·10⁻³ la
                    pendiente es 2 y el desacuerdo llega a 10⁻⁷.» (3) «Con perturbaciones de más de una celda, el cociente mide la pendiente promedio de un{' '}
                    <InlineMath math="\hat J" /> discreto que ondula a escala de la malla; no es un error del adjunto.» Es la prueba de Taylor de la
                    literatura en su versión centrada: la versión de un lado, <InlineMath math="|\hat J(u+\delta d)-\hat J(u)-\delta\nabla\hat J\cdot d|" />,
                    cae con pendiente 2 si el gradiente es correcto y con pendiente 1 si no lo es.
                </p>
                <h4>7. Limitaciones de esta verificación</h4>
                <ul>
                    <li>Comprueba la derivada del <InlineMath math="\hat J" /> <b>discreto</b>: que el código deriva bien lo que calcula. No dice nada de la
                        distancia entre el <InlineMath math="\hat J" /> discreto y el continuo (error de malla y de paso de tiempo), ni de si el modelo es el
                        correcto.</li>
                    <li>Es <b>local</b> (en <InlineMath math="u^0" />) y <b>direccional</b>: tres direcciones no son 73. Una derivada mal calculada que sea
                        pequeña en esas direcciones pasaría; por eso una de ellas es la que usa el optimizador y otra aísla <InlineMath math="z_p" />.</li>
                    <li>El cociente centrado supone <InlineMath math="\hat J" /> suave en <InlineMath math="u^0\pm\delta d" />: el recorte{' '}
                        <InlineMath math="\mathbf c\leftarrow\max(\mathbf c,0)" /> y la dependencia de la malla en <InlineMath math="z_p" /> pueden introducir
                        quiebres que el adjunto no ve. Con la carga en P2 la dirección de <InlineMath math="z_p" /> ya es O(δ²); con P1 no lo era.</li>
                    <li>Dice si <InlineMath math="\nabla\hat J" /> es correcto, no si es <b>útil</b>: un gradiente exacto de un funcional mal escalado sigue
                        dando una optimización lenta.</li>
                </ul>
                <h4>Prueba corta y configuración real</h4>
                <p>
                    Prueba corta: 3 pasos de 10 h, <InlineMath math="C_0\equiv1" />, dos regiones inmóviles y malla gruesa; cuatro direcciones (−∇Ĵ, Q
                    uniforme, Q al azar y (Q, z_p) al azar); sirve para depurar porque cada evaluación tarda segundos. Configuración real: la de la
                    optimización en el control inicial, con la carga en P2. En la real también se comparó solo el término de calidad{' '}
                    <InlineMath math="J_m" /> (el resto del funcional es analítico): {REAL.length ? `e(J_m) ≤ ${fmtE(Math.max(...REAL.map(r => r.err_J1)))}` : 'pendiente'}.
                </p>
            </Notas>
        </SlideLayout>
    );
}

A3R09.ecuaciones = [];
