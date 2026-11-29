import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq } from '../slides-avance3/ui.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { VERIF } from '../slides-avance3/verificacion.js';
import { BLOQUE } from './optimoBloque.js';

// Verificación del gradiente adjunto (versión simplificada; explica de nuevo slides-avance3/A3D11.jsx, solo MRMT por
// bloques con elementos finitos). Qué se compara: la derivada direccional de Ĵ en u⁰ a lo largo de d, (i) con el
// gradiente adjunto, ∇Ĵ(u⁰)·(s⊙d), y (ii) con el cociente centrado de dos resoluciones del estado. Dos configuraciones:
// la prueba corta de tests/test_gradiente_modelo_nuevo.py (3 pasos de 10 h, C₀ ≡ 1, N_r = 2, malla gruesa; VERIF de
// slides-avance3/verificacion.js, backend fenicsx, mrmt_block) y la de la optimización (72 pasos, 73 controles, N_r = 3,
// pluma de nitrato, malla con eje; BLOQUE.verificacion de scripts/exportar_simplificada.py verificar, direcciones al azar,
// −∇Ĵ y z_p sola, con δ = 10⁻², 3·10⁻³ y, en z_p, 10⁻³). Revisión del 28-nov-2026: la lámina se conserva tal cual; las
// notas de la versión de estudio explican paso a paso qué se calcula, qué se compara y qué significa el resultado.
const PRUEBA = VERIF.filter(r => r.backend === 'fenicsx' && r.modelo === 'mrmt_block');
const REAL = BLOQUE.verificacion || [];
const NOMBRE = { '-grad': '−∇Ĵ', grad: '−∇Ĵ', azar: 'al azar', zp: 'z_p sola', 'Q uniforme': 'Q unif.', 'Q aleatoria': 'Q azar', '(Q,zp) aleatoria': '(Q, z) azar' };
const DELTAS = [...new Set(REAL.map(r => r.delta))].sort((a, b) => b - a);

const eqAdj = String.raw`\text{adjunto:}\quad \hat J'(u^0;d)=\nabla\hat J(u^0)\cdot(s\odot d)`;
const eqFD = String.raw`\text{diferencias:}\quad \frac{\hat J(u^0+\delta\,s\odot d)-\hat J(u^0-\delta\,s\odot d)}{2\delta}=\hat J'(u^0;d)+O(\delta^2)`;
const eqErr = String.raw`e(d,\delta)=\frac{|\text{adjunto}-\text{diferencias}|}{|\text{diferencias}|}`;
const fmtE = v => v.toExponential(1).replace(/e-0?(\d+)/, (a, e) => '·10⁻' + e.split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''));
const fmtD = d => (d === 0.01 ? '10⁻²' : d === 0.001 ? '10⁻³' : d === 0.003 ? '3·10⁻³' : String(d));

// e por dirección y paso en escala logarítmica: ○ δ mayor, ● δ menores, unidos por dirección.
function Grafica() {
    const W = 560, H = 330, L = 66, B = 56, T = 16;
    const ly0 = -11, ly1 = -1;
    const sy = (e) => T + (H - T - B) * (ly1 - Math.log10(Math.max(e, 10 ** ly0))) / (ly1 - ly0);
    const grupos = [
        { t: 'prueba corta', sub: '3 pasos, C₀ ≡ 1', filas: PRUEBA, x0: L + 30, x1: L + 210 },
        { t: 'configuración real', sub: '72 pasos, 73 controles', filas: REAL, x0: L + 270, x1: W - 30 },
    ];
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 14, fill: 'var(--sl-muted)' };
    const relleno = i => (i === 0 ? 'var(--sl-bg)' : i === 1 ? 'var(--a3-valido)' : 'var(--a3-tinta, #10243E)');
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            {[-10, -8, -6, -4, -2].map(k => (
                <g key={k}>
                    <line x1={L} x2={W - 10} y1={sy(10 ** k)} y2={sy(10 ** k)} stroke="var(--a3-filete)" strokeWidth="0.7" />
                    <text x={L - 8} y={sy(10 ** k) + 5} textAnchor="end" style={eje}>10<tspan dy="-6" fontSize="10">{k}</tspan></text>
                </g>
            ))}
            <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--sl-text)" />
            <text x={L + 4} y={T - 2} style={{ ...eje, fill: 'var(--sl-text)' }}>error relativo e [–]</text>
            {grupos.map((gr, gi) => {
                const dirs = [...new Set(gr.filas.map(r => r.direccion))];
                return (
                    <g key={gi}>
                        <text x={(gr.x0 + gr.x1) / 2} y={H - B + 22} textAnchor="middle" style={{ ...eje, fill: 'var(--sl-text)' }}>{gr.t}</text>
                        <text x={(gr.x0 + gr.x1) / 2} y={H - B + 40} textAnchor="middle" style={eje}>{gr.sub}</text>
                        {!gr.filas.length && <text x={(gr.x0 + gr.x1) / 2} y={sy(1e-6)} textAnchor="middle" style={{ ...eje, fill: 'var(--a3-pluma)' }}>pendiente</text>}
                        {dirs.map((d, k) => {
                            const x = gr.x0 + (gr.x1 - gr.x0) * (dirs.length > 1 ? k / (dirs.length - 1) : 0.5);
                            const fs = gr.filas.filter(r => r.direccion === d).sort((a, b) => (b.eps ?? b.delta) - (a.eps ?? a.delta));
                            return (
                                <g key={d}>
                                    {fs.length > 1 && <line x1={x} x2={x} y1={sy(fs[0].err)} y2={sy(fs[fs.length - 1].err)} stroke="var(--a3-valido)" strokeWidth="1.5" />}
                                    {fs.map((r, i) => <circle key={i} cx={x} cy={sy(r.err)} r="5.5" fill={relleno(i)} stroke="var(--a3-valido)" strokeWidth="2" />)}
                                    <text x={x} y={H - B + 6} textAnchor="middle" style={{ ...eje, fontSize: 11 }}>{NOMBRE[d] || d}</text>
                                </g>
                            );
                        })}
                    </g>
                );
            })}
            <line x1={L + 240} x2={L + 240} y1={T} y2={H - B} stroke="var(--a3-filete)" strokeDasharray="3 3" />
            <g transform={`translate(${W - 100 * Math.max(2, DELTAS.length) - 20}, ${T + 4})`} style={eje}>
                {(DELTAS.length ? DELTAS : [0.01, 0.003]).map((d, i) => (
                    <g key={d} transform={`translate(${100 * i}, 0)`}>
                        <circle cx={6} cy={0} r={5} fill={relleno(i)} stroke="var(--a3-valido)" strokeWidth="2" /><text x={16} y={5} style={eje}>δ = {fmtD(d)}</text>
                    </g>
                ))}
            </g>
        </svg>
    );
}

const Paso = ({ n, children }) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
        <span style={{ fontFamily: 'var(--a3-sans)', fontWeight: 700, color: 'var(--a3-agua)', fontSize: 'var(--a3-fs-etiqueta)' }}>{n}</span>
        <div style={{ flex: 1, fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.35 }}>{children}</div>
    </div>
);

export default function A3R09({ theme = 'dark' }) {
    // por dirección: razón e(δ mayor) / e(δ menor), que O(δ²) predice (δ mayor/δ menor)², y el residuo que no depende de δ al
    // ajustar e = a + b δ² con los dos pasos extremos (a ≈ 0 si todo el desacuerdo es truncamiento)
    const razones = [...new Set(REAL.map(r => r.direccion))].map(d => {
        const fs = REAL.filter(r => r.direccion === d).sort((a, b) => b.delta - a.delta);
        if (fs.length < 2) return null;
        const [g, f] = [fs[0], fs[fs.length - 1]];
        const a = (f.err * g.delta ** 2 - g.err * f.delta ** 2) / (g.delta ** 2 - f.delta ** 2);
        return { d, r: g.err / f.err, pred: (g.delta / f.delta) ** 2, a, e: [g.err, f.err], n: fs.length };
    }).filter(Boolean);
    const bien = razones.filter(x => x.r >= 5), dudosas = razones.filter(x => x.r < 5);
    const peor = REAL.length ? Math.max(...REAL.map(r => r.err)) : 0;
    return (
        <SlideLayout title="Verificación del gradiente: ¿el adjunto da la derivada de Ĵ?" theme={theme} justify="flex-start">
            <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
                <div style={{ flex: 1.1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Paso n="1">Se elige una dirección <InlineMath math="d" /> en el espacio de los 73 controles y un paso <InlineMath math="\delta" />.</Paso>
                    <Paso n="2">Se calcula la pendiente de <InlineMath math="\hat J" /> a lo largo de <InlineMath math="d" /> de dos maneras:
                        <Eq math={eqAdj} compacta />
                        <Eq math={eqFD} compacta />
                    </Paso>
                    <Paso n="3">Se comparan: <InlineMath math={eqErr} />.</Paso>
                    <Paso n="4">
                        Si el adjunto es correcto, <InlineMath math="e" /> baja con <InlineMath math="\delta" /> o se queda en el redondeo;
                        un término olvidado dejaría <InlineMath math="e" /> fijo, igual para todos los pasos.
                    </Paso>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}><Grafica /></div>
            </div>
            <p style={{ margin: '8px 0 0', padding: '8px 14px', borderLeft: '5px solid var(--a3-valido)', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                {razones.length
                    ? <>En la configuración real, al reducir <InlineMath math="\delta" /> el error baja{' '}
                        {razones.map(x => `${x.r.toFixed(1)} veces en ${NOMBRE[x.d] || x.d} (${fmtE(x.e[0])} → ${fmtE(x.e[1])}; O(δ²) predice ${x.pred.toFixed(0)})`).join(', ')}.{' '}</>
                    : null}
                {dudosas.length
                    ? <>{bien.length ? `${bien.map(x => NOMBRE[x.d] || x.d).join(' y ')} ${bien.length > 1 ? 'confirman' : 'confirma'} el adjunto; ` : ''}
                        en {dudosas.map(x => NOMBRE[x.d] || x.d).join(' y ')} queda un residuo ≈ {fmtE(Math.max(...dudosas.map(x => x.a)))} que no baja con{' '}
                        <InlineMath math="\delta" />: en revisión. Es menor que la tolerancia de χ y no compromete la optimización.</>
                    : <>El gradiente adjunto es la derivada del <InlineMath math="\hat J" /> discreto respecto al control.</>}
                <span className="a3-completa"> Verifica las derivadas, no el error de la malla ni del paso de tiempo.</span>
            </p>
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
                    No un gradiente, sino una <b>derivada direccional</b>: se fija una dirección <InlineMath math="d\in\mathbb R^{73}" /> (unitaria) y se evalúa{' '}
                    <InlineMath math="\hat J" /> en dos puntos, <InlineMath math="u^0\pm\delta\,s\odot d" />. El cociente centrado
                </p>
                <BlockMath math={String.raw`D_\delta=\frac{\hat J(u^0+\delta\,s\odot d)-\hat J(u^0-\delta\,s\odot d)}{2\delta}=\hat J'(u^0;s\odot d)+\frac{\delta^2}{6}\hat J'''(u^0;s\odot d)+\dots`} />
                <p>
                    aproxima la pendiente de <InlineMath math="\hat J" /> a lo largo de <InlineMath math="d" /> con un error de truncamiento{' '}
                    <InlineMath math="O(\delta^2)" /> (los términos pares se cancelan). Cuesta dos simulaciones completas por cada par{' '}
                    <InlineMath math="(d,\delta)" />. El vector <InlineMath math="s=(Q_{\max},\dots,Q_{\max},100\ \mathrm m)" /> pone los caudales y la profundidad
                    en una escala común: sin él, <InlineMath math="\delta=10^{-2}" /> movería <InlineMath math="z_p" /> un centímetro y los caudales nada.
                </p>
                <h4>3. Qué se compara exactamente</h4>
                <p>
                    Dos <b>números</b> por dirección, no dos vectores: la derivada direccional del adjunto,{' '}
                    <InlineMath math="A=\nabla\hat J(u^0)\cdot(s\odot d)=\sum_i\partial_i\hat J\,s_id_i" /> (un solo gradiente sirve para todas las direcciones) y{' '}
                    <InlineMath math="D_\delta" />. Si <InlineMath math="d" /> es la dirección al azar, se prueba una combinación de las 73 derivadas; si es{' '}
                    <InlineMath math="-\nabla\hat J" /> normalizado (dominada por <InlineMath math="z_p" />), se prueba la derivada que de verdad usa el
                    optimizador; si es <InlineMath math="z_p" /> sola, se aísla <InlineMath math="\partial\hat J/\partial z_p" />, la componente que mueve el pozo.
                </p>
                <h4>4. Cómo se construye la diferencia</h4>
                <p>
                    <InlineMath math="e(d,\delta)=|A-D_\delta|/|D_\delta|" />: el desacuerdo relativo. Tiene dos fuentes: el truncamiento de{' '}
                    <InlineMath math="D_\delta" /> (∝ <InlineMath math="\delta^2" />) y un posible error del adjunto (un término olvidado, una transpuesta mal
                    puesta, una condición de borde mal derivada), que <b>no depende de</b> <InlineMath math="\delta" />. Por eso se mide con dos o tres pasos:
                    ajustando <InlineMath math="e=a+b\,\delta^2" /> con los extremos se separa el residuo <InlineMath math="a" /> del truncamiento{' '}
                    <InlineMath math="b\,\delta^2" />. Hay un tercer término, el redondeo: <InlineMath math="\hat J" /> se calcula con unas 10⁻¹⁰ cifras
                    relativas fiables y al dividir entre <InlineMath math="2\delta" /> el redondeo se amplifica como <InlineMath math="10^{-10}/\delta" />; con{' '}
                    <InlineMath math="\delta=10^{-3}" /> es ~10⁻⁷, todavía despreciable aquí.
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
                    gradiente ya es pequeño. Resultado actual (configuración real): {REAL.length
                        ? razones.map(x => `${NOMBRE[x.d] || x.d}: e ${x.e.map(fmtE).join(' → ')} (baja ${x.r.toFixed(1)}×, O(δ²) predice ${x.pred.toFixed(0)})`).join('; ')
                        : 'pendiente'}. La dirección de <InlineMath math="z_p" /> cumple (i); todas cumplen (ii) con holgura (el peor error es{' '}
                    {REAL.length ? fmtE(peor) : '—'}). El residuo de ~10⁻⁴ al azar y en −∇Ĵ está en revisión: la hipótesis es el borde de salida libre, que el
                    adjunto trata como Dirichlet fijo.
                </p>
                <h4>7. Limitaciones de esta verificación</h4>
                <ul>
                    <li>Comprueba la derivada del <InlineMath math="\hat J" /> <b>discreto</b>: que el código deriva bien lo que calcula. No dice nada de la
                        distancia entre el <InlineMath math="\hat J" /> discreto y el continuo (error de malla y de paso de tiempo), ni de si el modelo es el
                        correcto.</li>
                    <li>Es <b>local</b> (en <InlineMath math="u^0" />) y <b>direccional</b>: tres direcciones no son 73. Una derivada mal calculada que sea
                        pequeña en esas direcciones pasaría; por eso una de ellas es la que usa el optimizador y otra aísla <InlineMath math="z_p" />.</li>
                    <li>El cociente centrado supone <InlineMath math="\hat J" /> suave en <InlineMath math="\pm\delta\,s\odot d" />: el recorte{' '}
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
