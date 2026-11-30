import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq } from '../slides-avance3/ui.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { ESTADO_R1 } from './estadoR1.js';

// Estudio de trust-constr (solo en la versión de estudio, apéndice al final; pedido del usuario del 30-nov-2026: «en 20 todavía hay
// lagunas… tengo que entender el funcionamiento de forma minuciosa»). Cinco láminas: (1) el problema que resuelve de verdad,
// (2) un paso con μ fijo, (3) el bucle de μ, la parada y qué es una iteración, (4) lo que hizo R1, (5) el pseudocódigo. Todo
// verificado el 30-nov contra SciPy 1.17.1 (scipy/optimize/_trustregion_constr: minimize_trustregion_constr.py = MTC,
// tr_interior_point.py = TIP, equality_constrained_sqp.py = SQP, qp_subproblem.py = QP, canonical_constraint.py = CAN;
// _hessian_update_strategy.py = HUS; _differentiable_functions.py = DF) y contra el envoltorio del proyecto (codigo/fenicsx/adjoint.py
// optimize_fenicsx, funtions/optimizador.py, funtions/reanudar_trust_constr.py). Las referencias archivo:línea van en las notas.
// Datos de R1: estadoR1.js (estado guardado en cada iteración, exportar_simplificada.py validacion).
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', VALIDO = 'var(--a3-valido)';
const M = ({ t }) => <InlineMath math={t} />;
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = v => { const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(1)}·10${String(e).split('').map(c => SUP[c]).join('')}`; };
const nota = { margin: 0, fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)', lineHeight: 1.28 };

// bloque numerado: título, ecuación opcional y texto
const Bloque = ({ n, t, eq, children, fs = '19px' }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '34px minmax(0, 1fr)', columnGap: 10, borderTop: '1px solid var(--a3-filete)', padding: '2px 0' }}>
        <span style={{ fontFamily: 'var(--a3-sans)', fontWeight: 700, color: AGUA, fontSize: 'var(--a3-fs-etiqueta)' }}>{n}</span>
        <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontFamily: 'var(--a3-sans)', fontWeight: 600, fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)' }}>{t}</p>
            {eq && <div style={{ '--a3-fs-ec-compacta': fs }}><Eq math={eq} compacta /></div>}
            <p style={nota}>{children}</p>
        </div>
    </div>
);

// ── 1. El problema que resuelve de verdad ───────────────────────────────────
export function EstudioTC1({ theme = 'dark' }) {
    return (
        <SlideLayout title="Estudio · trust-constr (1): el problema que resuelve de verdad" theme={theme} justify="flex-start">
            <Bloque n="1" t="Forma canónica: 430 desigualdades c(u) ≤ 0"
                    eq={String.raw`\min_{u\in\mathbb R^{73}}\hat J(u)\quad\text{s.a.}\quad c(u)\le0,\qquad c(u)=\begin{pmatrix}c_{\rm cotas}\\ c_{\rm tanque}\\ c_{\rm ciclo}\end{pmatrix}\in\mathbb R^{146+144+140}`}>
                Cada fila con dos cotas finitas, <M t="l\le a^{\top}u\le r" />, da dos desigualdades: <M t="a^{\top}u-r\le0" /> y <M t="l-a^{\top}u\le0" />. Las
                cotas de las variables no tienen trato aparte: entran como una restricción lineal más (identidad). El ciclo va con su cota inferior 0,
                redundante con <M t="Q_n\ge0" />, y por eso cuenta doble: 146 + 144 + 140 = 430 (las 360 de la lámina 19 más 70 redundantes). Todas son
                lineales: <M t="c(u)=Au-b" />, con <M t="A\in\mathbb R^{430\times73}" />.
            </Bloque>
            <Bloque n="2" t="Holguras y barrera: las desigualdades se vuelven una pared suave"
                    eq={String.raw`\min_{u,\,s}\ \varphi_\mu(u,s)=\hat J(u)-\mu\sum_{i=1}^{430}\log s_i\quad\text{s.a.}\quad c(u)+s=0,\ \ s>0`}>
                <M t="s_i" /> es la holgura de la fila <M t="i" />: la distancia a esa restricción, en sus unidades (m²/s, m³ o m). Con <code>keep_feasible</code>{' '}
                (la opción <code>--factible</code>, usada en toda la serie 34) se fija <M t="s_i=-c_i(u)" /> en cada punto: la igualdad se cumple exacta y
                todos los iterados están dentro de <M t="\mathcal U_{ad}" />. Si en un punto de prueba alguna <M t="s_i\le0" />, <M t="\log s_i=-\infty" />,{' '}
                <M t="\varphi_\mu=+\infty" /> y el punto se rechaza. Cerca de una pared <M t="-\mu\log s_i" /> crece sin cota: nunca se cruza.
            </Bloque>
            <Bloque n="3" t="Lo que cumple el mínimo de cada subproblema: las KKT perturbadas"
                    eq={String.raw`\nabla\hat J(u)+A^{\top}v=0,\qquad v_i\,s_i=\mu\ \ (i=1,\dots,430),\qquad s>0,\ v>0`}>
                <M t="v_i" /> es el multiplicador de la fila <M t="i" />. Con <M t="\mu>0" /> todas las holguras son positivas y el producto{' '}
                <M t="v_is_i" /> vale <M t="\mu" /> en todas: las restricciones activas tienen holgura pequeña (<M t="s_i\approx\mu/v_i" />) y las inactivas,
                multiplicador pequeño. Si <M t="\mu\to0" />, <M t="v_is_i\to0" />: son las KKT del problema original (complementariedad). Los mínimos{' '}
                <M t="u(\mu)" /> forman el <b>camino central</b>; el método no lo sigue exacto, lo persigue: resuelve cada subproblema a medias y baja μ.
            </Bloque>
            <Bloque n="4" t="Escala del paso: cambio absoluto en u, relativo en cada holgura"
                    eq={String.raw`d=(d_u,\ \tilde d_s),\qquad s^+=s\circ(1+\tilde d_s),\qquad \|d\|_2\le\Delta,\qquad \tilde d_s\ge-0.995`}>
                El paso se mide en variables escaladas (<M t="S=\mathrm{diag}(1,s)" />): <M t="\tilde d_s" /> es el cambio relativo de cada holgura. La región
                de confianza <M t="\|d\|\le\Delta" /> limita a la vez cuánto se mueve <M t="u" /> y cuánto cambian, en proporción, las holguras; y la caja{' '}
                <M t="\tilde d_s\ge-0.995" /> (fracción al borde, <M t="\tau=0.995" />) impide que una holgura pierda más del 99.5 % en un paso. Por eso Δ
                puede llegar a valores enormes (en R1, hasta {sci(Math.max(...ESTADO_R1.map(r => r[3])))}) sin que{' '}
                <M t="u" /> se mueva mucho: el radio también cuenta el cambio relativo de 430 holguras. <M t="u" /> además está escalado:{' '}
                <M t="\xi=u/s_u" />, <M t="s_u=(Q_{\max},\dots,Q_{\max},z_{\max}-z_{\min})" />.
            </Bloque>
            <Notas titulo="Referencias en el código (SciPy 1.17.1 y proyecto)">
                <p>Forma canónica c ≤ 0 y conversión de cada fila: CAN:8–12, 51–69, 264–327; cotas como restricción lineal: _constraints.py:362–363 y
                    MTC:377–381 (con keep_feasible, «cotas estrictas»: MTC:348, TIP:86–93). Conteo de 430 comprobado con las clases internas de SciPy
                    sobre las restricciones reales. Barrera: TIP:23–29, 70–114 (el docstring de MTC:180–182 dice «+», es una errata: el código resta).
                    keep_feasible: s_i := −c_i(x) en TIP:52 y 106. Escalado S y paso z⁺ = z + S d: TIP:116–129, SQP:160. Fracción al borde: TIP:301,
                    329–331. Escalado de u: codigo/fenicsx/adjoint.py (optimize_fenicsx). KKT perturbadas y camino central: Nocedal y Wright, cap. 19.</p>
            </Notas>
        </SlideLayout>
    );
}

// ── 2. Un paso con μ fijo ───────────────────────────────────────────────────
export function EstudioTC2({ theme = 'dark' }) {
    return (
        <SlideLayout title="Estudio · trust-constr (2): un paso con μ fijo" theme={theme} justify="flex-start">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 26 }}>
                <div>
                    <Bloque n="1" t="Gradiente y jacobiano" fs="19px" eq={String.raw`\hat g=\begin{pmatrix}\nabla\hat J(u)\\-\mu\,e\end{pmatrix},\qquad \hat A=\begin{pmatrix}A & \mathrm{diag}(s)\end{pmatrix}`}>
                        <M t="\nabla\hat J(u)" />: una simulación directa y una adjunta (en <M t="u_0" /> y en cada punto de prueba que se evalúa).
                    </Bloque>
                    <Bloque n="2" t="Multiplicadores por mínimos cuadrados" fs="19px" eq={String.raw`v=\arg\min_v\|\hat g+\hat A^{\top}v\|_2=-(\hat A\hat A^{\top})^{-1}\hat A\,\hat g`}>
                        La mejor estimación de <M t="v" /> en el punto actual (QR de <M t="\hat A^\top" />); no se impone signo. Se recalcula solo en puntos aceptados.
                    </Bloque>
                    <Bloque n="3" t="Modelo cuadrático" fs="19px" eq={String.raw`q(d)=\hat g^{\top}d+\tfrac12\,d^{\top}Hd,\qquad H=\begin{pmatrix}B&0\\0&\Sigma\end{pmatrix},\ \ \Sigma_{ii}=v_is_i\ (\text{o }\mu)`}>
                        <M t="B" />: BFGS de <M t="\nabla^2\hat J" /> (las restricciones son lineales, así que es también la de la lagrangiana). <M t="\Sigma" />: la
                        curvatura de la barrera en las holguras escaladas (<M t="v_is_i" /> si <M t="v_i>0" />, si no <M t="\mu" />).
                    </Bloque>
                    <Bloque n="4" t="El paso: solo tangencial (CG proyectado)" fs="19px"
                            eq={String.raw`\min_d\ q(d)\ \ \text{s.a.}\ \ \hat Ad=0,\ \ \|d\|\le\Delta,\ \ \tilde d_s\ge-0.995`}>
                        Con <code>keep_feasible</code>, <M t="c(u)+s=0" /> ya se cumple: el paso normal de Byrd–Omojokun es cero. <M t="\hat Ad=0" /> es{' '}
                        <M t="A\,d_u+S\tilde d_s=0" />: las holguras se mueven con <M t="u" /> y, como <M t="c" /> es lineal, siguen siendo exactas. Gradiente
                        conjugado en el núcleo de <M t="\hat A" />; para al llegar a la tolerancia, al borde de la región, con curvatura negativa o tras 73
                        iteraciones.
                    </Bloque>
                </div>
                <div>
                    <Bloque n="5" t="Qué ve el modelo en función de u" fs="19px"
                            eq={String.raw`q=\Big(\nabla\hat J+\textstyle\sum_i\frac{\mu}{s_i}a_i\Big)^{\!\top}d_u+\tfrac12\,d_u^{\top}\Big(B+\sum_i\frac{v_i}{s_i}a_ia_i^{\top}\Big)d_u`}>
                        Sustituyendo <M t="\tilde d_{s,i}=-a_i^{\top}d_u/s_i" />: cada pared empuja hacia dentro (<M t="\mu/s_i" />) y añade curvatura{' '}
                        <M t="v_i/s_i\approx\mu/s_i^2" /> en su normal. Cerca de una restricción (<M t="s_i" /> chico) esa curvatura domina y el paso sale casi
                        paralelo a ella: es lo que dobla el camino en la lámina 20.
                    </Bloque>
                    <Bloque n="6" t="Evaluar y aceptar" fs="19px" eq={String.raw`r=\frac{\varphi_\mu(u,s)-\varphi_\mu(u^+,s^+)}{-q(d)},\qquad \text{aceptar si } r\ge10^{-8}`}>
                        Si <M t="u^+" /> sale de <M t="\mathcal U_{ad}" />, <M t="\varphi_\mu=+\infty" />: rechazo <b>sin simular</b>. Si no, directo y adjunto en{' '}
                        <M t="u^+" />, y la BFGS se actualiza con <M t="(u^+-u_{\rm últ},\ \nabla\hat J^+-\nabla\hat J_{\rm últ})" /> <b>aunque luego se rechace</b>{' '}
                        (se omite si la curvatura es ≤ 10⁻⁸; la primera vez se reescala <M t="B_0=I" />). La función de mérito es{' '}
                        <M t="\varphi_\mu" /> sola: la violación es 0 y la penalización se queda en 1.
                    </Bloque>
                    <Bloque n="7" t="Nuevo radio" fs="19px">
                        <M t="r\ge0.9" />: <M t="\Delta\leftarrow\max(7\|d\|,\Delta)" />; <M t="0.3\le r<0.9" />: <M t="\max(2\|d\|,\Delta)" />;{' '}
                        <M t="10^{-8}\le r<0.3" />: igual; <M t="r<10^{-8}" /> (rechazo): con <M t="\Delta_n=\frac{1-10^{-8}}{1-r}\|d\|" />,{' '}
                        <M t="\Delta\leftarrow0.5\Delta" /> si <M t="\Delta_n\ge0.5\Delta" />, <M t="\Delta_n" /> si está entre <M t="0.1\Delta" /> y{' '}
                        <M t="0.5\Delta" />, <M t="0.1\Delta" /> si es menor (o si <M t="r=-\infty" />). Sin radio mínimo.
                    </Bloque>
                </div>
            </div>
            <Notas titulo="Referencias en el código">
                <p>ĝ y Â escalados: TIP:152–177; bloque de holguras del hessiano: TIP:220–255. Multiplicadores: SQP:96, 219; PRJ:220–227. Paso normal
                    (dogleg, cero si b = 0): SQP:115–118, QP:315–408. Paso tangencial (CG proyectado de Gould–Hribar–Nocedal): SQP:127–134, QP:411–637;
                    tolerancia QP:525; máximo n − m = 503 − 430 = 73 iteraciones: QP:532–537. Penalización y reducción predicha: SQP:140–155; mérito
                    φ_μ + ν‖b‖: SQP:158–168; corrección de segundo orden SQP:171–189 (con keep_feasible no hace nada: b⁺ = 0). Radio: SQP:192–208;
                    aceptación y ν restaurado si se rechaza: SQP:211–229. BFGS: HUS:139–162 (B₀ = I y reescala inicial), 361–410 (fórmula y
                    skip_update con min_curvature 10⁻⁸); actualización en cada punto evaluado: DF:337–350, 378–389. El proyecto pasa{' '}
                    <code>BFGSReanudable()</code> (funtions/reanudar_trust_constr.py), igual a <code>BFGS()</code> con estado restaurable.</p>
                <p>Rareza verificada en un problema de juguete: si el CG toca la bola o encuentra curvatura negativa estando ya fuera de la caja de
                    holguras, el recorte <code>reinforce_box_boundaries</code> (QP:566, 586) rompe <M t="\hat Ad=0" />, el punto de prueba sale de las
                    cotas y se rechaza sin simular. Es la explicación más probable del rechazo sin evaluación de R1 (iteración 5), sin comprobar en la
                    corrida real.</p>
            </Notas>
        </SlideLayout>
    );
}

// ── 3. El bucle de μ, la parada y qué es una iteración ──────────────────────
export function EstudioTC3({ theme = 'dark' }) {
    const th = { textAlign: 'left', padding: '2px 10px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)', fontWeight: 600 };
    const td = { padding: '2px 10px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-text)' };
    return (
        <SlideLayout title="Estudio · trust-constr (3): el bucle de μ, la parada y qué es una iteración" theme={theme} justify="flex-start">
            <Bloque n="1" t="Cuándo se da por resuelto el subproblema de un μ"
                    eq={String.raw`\|\hat g+\hat A^{\top}v\|_\infty<\varepsilon_\mu\quad(\text{o }\Delta<10^{-8})\ \ \Longrightarrow\ \ \mu\leftarrow0.2\,\mu,\ \ \varepsilon\leftarrow0.2\,\varepsilon,\ \ \Delta\leftarrow\max(\Delta_0,5\Delta)`}>
                <M t="\|\hat g+\hat A^{\top}v\|" /> es el residuo de las KKT perturbadas en variables escaladas: su parte en <M t="u" /> es{' '}
                <M t="\nabla\hat J+A^{\top}v" /> y su parte en las holguras es <M t="s_iv_i-\mu" />. Valores iniciales (los de SciPy; la serie 34 no los
                cambió): <M t="\mu_0=\varepsilon_0=0.1" />, <M t="\Delta_0=1" />. Al bajar μ el radio se reabre y la penalización vuelve a 1. La tolerancia
                baja con μ: cada subproblema se resuelve a medias, cada vez con más exigencia.
            </Bloque>
            <Bloque n="2" t="Parada del proyecto: χ, la medida de criticidad"
                    eq={String.raw`\chi(\xi)=\big\|\xi-P_{\mathcal U}\big(\xi-\nabla_\xi\hat J(\xi)\big)\big\|_\infty<10^{-4},\qquad \chi=0\iff -\nabla\hat J\in N_{\mathcal U}(\xi)\iff\text{KKT}`}>
                En el último iterado aceptado, en variables escaladas. <M t="P_{\mathcal U}" />: la proyección euclídea sobre <M t="\mathcal U_{ad}" />, un
                problema cuadrático pequeño (SLSQP) sin simulaciones, certificado con su propio residuo KKT (≤ 10⁻⁶). Es el único lugar donde se proyecta:
                una vez por iteración, solo para medir. Se para si <M t="\chi<10^{-4}" />, el residuo de la proyección ≤ 10⁻⁶ y la violación &lt; 10⁻⁸.
                Las paradas propias de SciPy no actúan: <code>gtol</code> = 10⁻¹² es inalcanzable a propósito, y el tope de iteraciones de R1 se amplió
                (continuación exacta) hasta cumplir χ.
            </Bloque>
            <Bloque n="3" t="Qué cuenta como «iteración» (nit)"
                    eq={String.raw`\text{nit}=1+\text{aceptados}+\text{rechazados}+\text{cambios de }\mu`}>
                Cada vez que SciPy revisa la parada suma una: al empezar cada subproblema (incluido el primero) y tras cada paso de prueba, aceptado o
                no. En los rechazos y en los cambios de μ el iterado no se mueve y χ se repite.
            </Bloque>
            <table style={{ marginTop: 6, borderCollapse: 'collapse', borderTop: '1.5px solid var(--sl-text)', borderBottom: '1.5px solid var(--sl-text)' }}>
                <thead><tr style={{ borderBottom: '1px solid var(--a3-filete)' }}>
                    <th style={th}>tipo de iteración</th><th style={th}>simulaciones (directa + adjunta)</th><th style={th}>en R1 (176)</th>
                </tr></thead>
                <tbody>
                    {[['arranque (u₀)', '1 + 1', '1'], ['paso aceptado', '1 + 1', String(ESTADO_R1.slice(1).filter((r, i) => r[1] === ESTADO_R1[i][1] && r[5]).length)],
                      ['paso rechazado, punto dentro de 𝒰ad', '1 + 1 (la BFGS se actualiza igual)', '1 (iteración 23)'],
                      ['paso rechazado, punto fuera de 𝒰ad', '0', '1 (iteración 5)'],
                      ['cambio de μ', '0', String(ESTADO_R1.slice(1).filter((r, i) => r[1] !== ESTADO_R1[i][1]).length)]].map(f => (
                        <tr key={f[0]}><td style={td}>{f[0]}</td><td style={td}>{f[1]}</td><td style={{ ...td, textAlign: 'right' }}>{f[2]}</td></tr>
                    ))}
                </tbody>
            </table>
            <Notas titulo="Referencias en el código">
                <p>Subproblema resuelto y cambio de μ: TIP:257–277, 304, 342, 347–357 (BARRIER_DECAY_RATIO = 0.2). Valores por defecto: MTC:117–129. Lo que
                    fija el proyecto (gtol = 10⁻¹², xtol = 10⁻⁸, maxiter, μ₀, Δ₀): codigo/fenicsx/adjoint.py, optimize_fenicsx. Orden de las paradas
                    (callback, gtol, xtol con barrier_tol, maxiter): MTC:497–515; el mensaje «maximum number of function evaluations» cuenta en realidad
                    nit. χ: codigo/fenicsx/adjoint.py (callback) y funtions/optimizador.py (proyectar, residuo_proyeccion: activas con holgura relativa
                    &lt; 10⁻⁹, multiplicadores ≥ 0 por NNLS). nit: MTC:64 (una llamada a stop_criteria por iteración), SQP:107. Costo por tipo de
                    iteración: DF:283, 292 (x₀), 337–350; la caché del proyecto hace que el adjunto reutilice el directo del mismo punto.</p>
            </Notas>
        </SlideLayout>
    );
}

// ── 4. Lo que hizo R1 ───────────────────────────────────────────────────────
function Panel({ y, log = true, etiqueta, lineas = [], marcas, alto = 150, eje }) {
    const W = 1240, H = alto, L = 90, R = 16, T = 8, B = eje ? 26 : 8;
    const n = ESTADO_R1.length, v = ESTADO_R1.map(y).filter(x => x > 0 && isFinite(x));
    const f = log ? Math.log10 : x => x;
    const y0 = Math.floor(f(Math.min(...v, ...lineas.map(l => l.v)))), y1 = Math.ceil(f(Math.max(...v)));
    const sx = i => L + (W - L - R) * (i - 1) / (n - 1);
    const sy = x => T + (H - T - B) * (y1 - f(x)) / (y1 - y0);
    const ej = { fontFamily: 'var(--a3-sans)', fontSize: 14, fill: 'var(--sl-muted)' };
    const paso = Math.max(1, Math.ceil((y1 - y0) / 4));
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            {Array.from({ length: Math.floor((y1 - y0) / paso) + 1 }, (_, k) => y0 + k * paso).map(k => (
                <g key={k}><line x1={L} x2={W - R} y1={sy(10 ** k)} y2={sy(10 ** k)} stroke="var(--a3-filete)" strokeWidth="0.6" />
                    <text x={L - 6} y={sy(10 ** k) + 5} textAnchor="end" style={ej}>10<tspan dy="-6" fontSize="10">{k}</tspan></text></g>
            ))}
            <text x={L + 6} y={T + 14} style={{ ...ej, fill: 'var(--sl-text)' }}>{etiqueta}</text>
            {marcas && marcas.map(m => <line key={m.i} x1={sx(m.i)} x2={sx(m.i)} y1={T} y2={H - B} stroke={m.c} strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.7" />)}
            {lineas.map(l => <g key={l.t}><line x1={L} x2={W - R} y1={sy(l.v)} y2={sy(l.v)} stroke={l.c} strokeWidth="1.5" strokeDasharray="6 4" />
                <text x={W - R - 4} y={sy(l.v) - 4} textAnchor="end" style={{ ...ej, fill: l.c }}>{l.t}</text></g>)}
            <polyline points={ESTADO_R1.map((r, i) => `${sx(i + 1).toFixed(1)},${sy(Math.max(y(r), 10 ** y0)).toFixed(1)}`).join(' ')} fill="none" stroke={AGUA} strokeWidth="1.8" />
            <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--sl-text)" />
            {eje && <>{[1, 25, 50, 75, 100, 125, 150, 176].map(i => <text key={i} x={sx(i)} y={H - 6} textAnchor="middle" style={ej}>{i}</text>)}
                <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--sl-text)" /></>}
        </svg>
    );
}

export function EstudioTC4({ theme = 'dark' }) {
    const E = ESTADO_R1;
    const cambiosMu = E.slice(1).map((r, i) => (r[1] !== E[i][1] ? r[0] : null)).filter(Boolean);
    const rechazos = E.slice(1).map((r, i) => (r[1] === E[i][1] && !r[5] ? r[0] : null)).filter(Boolean);
    const marcas = [...cambiosMu.map(i => ({ i, c: VALIDO })), ...rechazos.map(i => ({ i, c: PLUMA }))];
    const paro = E.find(r => r[7] < 1e-4);
    return (
        <SlideLayout title="Estudio · trust-constr (4): lo que hizo R1, iteración por iteración" theme={theme} justify="flex-start">
            <p style={{ ...nota, marginBottom: 2 }}>
                Líneas verticales: <span style={{ color: VALIDO, fontWeight: 600 }}>cambio de μ</span> ({cambiosMu.length}: iteraciones {cambiosMu.join(', ')}) y{' '}
                <span style={{ color: PLUMA, fontWeight: 600 }}>paso rechazado</span> ({rechazos.length}: {rechazos.join(' y ')}). Estado guardado de trust-constr
                en cada iteración de R1 y su continuación.
            </p>
            <Panel y={r => r[7]} etiqueta="χ (criticidad)" lineas={[{ v: 1e-4, t: 'χ = 10⁻⁴', c: VALIDO }]} marcas={marcas} alto={170} />
            <Panel y={r => r[1]} etiqueta="μ (barrera; la tolerancia del subproblema es igual)" marcas={marcas} alto={140} />
            <Panel y={r => r[3]} etiqueta="Δ (radio de confianza, en variables escaladas)" marcas={marcas} alto={160} eje />
            <p style={{ ...nota, marginTop: 4, color: 'var(--sl-text)' }}>
                Lectura: μ baja de 0.1 a {sci(E[E.length - 1][1])} en {cambiosMu.length} escalones (cada uno ×0.2); entre escalones el iterado
                persigue el mínimo de ese μ y χ baja; tras cada escalón el radio se reabre (Δ ← máx(1, 5Δ)) y el iterado puede acercarse más a las
                paredes activas. El radio crece hasta {sci(Math.max(...E.map(r => r[3])))} porque mide también el cambio relativo de las
                holguras. χ &lt; 10⁻⁴ por primera vez en la iteración {paro ? paro[0] : '—'}: ahí se paró.
            </p>
            <Notas titulo="De dónde salen los datos">
                <p>codigo/data/output/optimizacion_nitrato_vscale_malla_eje_g1_prom_h2/mrmt_block_r1_estado/itNNN.npz y mrmt_block_r1_sigue_estado (la
                    continuación exacta desde la iteración 100): μ (<code>barrera</code>), tolerancia, radio, penalización (1 en todas) y el punto; χ del
                    registro de progreso. Un paso rechazado se reconoce porque el punto no cambia y μ tampoco; un cambio de μ, porque μ cambia (el punto
                    tampoco se mueve). Las cuentas cuadran: 1 + aceptados + rechazados + cambios de μ = 176. En R3 (77 iteraciones) hubo 13 rechazos y el
                    radio bajó ×0.1 seis veces seguidas antes de reabrirse con un cambio de μ.</p>
            </Notas>
        </SlideLayout>
    );
}

// ── 5. Pseudocódigo con las constantes reales ───────────────────────────────
const PSEUDO = `Datos: u0 dentro de 𝒰ad, Δ0 = 1, μ0 = ε0 = 0.1, τ = 0.995; trust-constr con keep_feasible, BFGS de Ĵ (B0 = I)
 1  Ĵ, ∇Ĵ ← simular(u0)                                  # 1 directa + 1 adjunta
 2  s ← −c(u0)  (430 holguras > 0);   μ ← μ0;  ε ← ε0;  Δ ← Δ0
 3  repetir                                               # bucle de barrera
 4    ĝ ← (∇Ĵ, −μe);  Â ← [A  diag(s)];  v ← −(ÂÂᵀ)⁻¹Â ĝ;  H ← diag(B, Σ)
 5    repetir                                             # pasos con μ fijo
 6      nit ← nit + 1;  χ ← ‖ξ − P_U(ξ − ∇ξĴ)‖∞            # proyección: solo para medir
 7      si χ < 1e-4: FIN
 8      si ‖ĝ + Âᵀv‖∞ < ε  o  Δ < 1e-8: salir              # subproblema resuelto
 9      d ← CG proyectado: min ĝᵀd + ½dᵀHd,  Âd = 0,  ‖d‖ ≤ Δ,  d̃s ≥ −τ
10      u⁺ ← u + d_u;  s⁺ ← −c(u⁺)
11      si alguna s⁺ ≤ 0:  r ← −∞                          # fuera de 𝒰ad: sin simular
12      si no:  Ĵ⁺, ∇Ĵ⁺ ← simular(u⁺);  B ← BFGS(B, u⁺ − u_últ, ∇Ĵ⁺ − ∇Ĵ_últ)
13              r ← [φμ(u,s) − φμ(u⁺,s⁺)] / [−q(d)]        # φμ = Ĵ − μ Σ log s
14      si r ≥ 0.9: Δ ← máx(7‖d‖, Δ)   si 0.3 ≤ r < 0.9: Δ ← máx(2‖d‖, Δ)
15      si r ≥ 1e-8:  u, s ← u⁺, s⁺;  recalcular ĝ, Â, v, H              # aceptado
16      si no:  Δ ← 0.5Δ, Δn o 0.1Δ  (Δn = (1 − 1e-8)/(1 − r)·‖d‖)       # rechazado
17    μ ← 0.2μ;  ε ← 0.2ε;  Δ ← máx(Δ0, 5Δ)`;

export function EstudioTC5({ theme = 'dark' }) {
    return (
        <SlideLayout title="Estudio · trust-constr (5): el algoritmo completo, con sus constantes" theme={theme} justify="flex-start">
            <pre style={{ margin: 0, padding: '10px 14px', fontFamily: 'var(--a3-mono, ui-monospace, monospace)', fontSize: 16.5, lineHeight: 1.42,
                          color: 'var(--sl-text)', background: 'var(--a3-recuadro, transparent)', border: '1px solid var(--a3-filete)', borderRadius: 6,
                          whiteSpace: 'pre-wrap' }}>{PSEUDO}</pre>
            <p style={{ ...nota, marginTop: 6 }}>
                Cómo estudiarlo: recorrer una iteración real con la lámina anterior al lado (líneas 6–16 en un paso aceptado; 11 o 12–16 en un rechazo; 8
                y 17 en un cambio de μ). Las tres ideas: la barrera convierte las 430 desigualdades en un problema sin bordes (1–2); el modelo cuadrático
                en la región de confianza da a la vez dirección y longitud (9, 14–16); μ → 0 lleva los mínimos de la barrera al óptimo con restricciones
                (17), y χ dice cuándo se llegó (6–7).
            </p>
            <Notas titulo="Simplificaciones respecto del código">
                <p>Se omiten las ramas que con <code>keep_feasible</code> no actúan: el paso normal (cero), la penalización (se queda en 1), la corrección
                    de segundo orden (b⁺ = 0) y las paradas propias de SciPy (gtol = 10⁻¹² inalcanzable; xtol con barrier_tol; maxiter, ampliado con la
                    continuación exacta). En la línea 4, <M t="\Sigma_{ii}=v_is_i" /> si <M t="v_i>0" /> y <M t="\mu" /> si no. En la 12 la BFGS se salta si{' '}
                    <M t="y^\top s\le10^{-8}s^\top Bs" />. Fuentes: TIP:280–361, SQP:61–231, MTC:471–515 y codigo/fenicsx/adjoint.py.</p>
            </Notas>
        </SlideLayout>
    );
}

export default EstudioTC1;
