import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq, Cita } from '../slides-avance3/ui.jsx';
import { useFases, reducida, suave, tramo, lerp } from '../slides-avance3/anim.js';
import { usePublica, Notas } from '../slides-avance3/version.jsx';
import { TC2D } from '../slides-avance3/trustConstr2d.js';

// Versión simplificada (copia de slides-avance3/A3D16.jsx). Revisión del 28-nov-2026 (2.ª, pedida por el usuario): seis
// fases —inicio y paso (modelo cuadrático en la región de confianza), aceptar o rechazar, la barrera, por qué el paso se curva
// junto al borde, μ → 0 y la convergencia (χ, KKT)—; el conjunto admisible y por qué no proyectar van en la lámina anterior,
// con el mismo esquema 2D. Cada fase con UNA ecuación arriba y a todo el ancho, la figura y una explicación breve; el registro
// del optimizador y las reglas de SciPy 1.17.1 (equality_constrained_sqp.py, 50–56 y 192–208: ρ y el radio;
// tr_interior_point.py: τ = 0.995, μ ← 0.2 μ, Δ ← máx(Δ₀, 5Δ)) solo en la versión de estudio. La figura conserva sus nueve
// fases internas (FIG_*); la lámina usa las fases 3, 4, 5, 7 y 8 (FIGS). Revisión del 29-nov (el usuario no la entendía): cinco
// fases, el algoritmo en seis líneas con las activas resaltadas (Algoritmo) y textos más cortos; «junto al borde» va en las notas.
// Revisión del 30-nov (el usuario: «salen cortadas algunas info, mejóralas y que estén mejor explicadas»): en la versión de
// estudio la columna derecha desbordaba 70–167 px (algoritmo + párrafo largo + registro + cuatro reglas + KKT). Ahora la figura
// lleva debajo el registro; a la derecha, el algoritmo en seis líneas cortas y la explicación en dos partes, «Qué hace» (el
// porqué, en palabras) y «En la figura» (lo que se ve), con versión pública (que, fig) y de estudio (queD, figD); de las
// reglas de SciPy solo la que actúa en la fase. Los textos largos anteriores (d), con todos los números, van a las notas.
// Del punto inicial al óptimo (tesis, Cap. III: algoritmo de optimización y eq:criticidad). La figura es una
// ilustración en 2D con iterados REALES de trust-constr (codigo/scripts/exportar_trust_constr_2d.py: mismo algoritmo y
// opciones que la serie 33, sobre un cuadrático con cotas y dos restricciones acopladas); no es la corrida del acuífero.
// Del mismo exportador salen ρ y Δ de cada paso (registro del SQP interno de scipy), la región de confianza de los dos
// primeros pasos, el camino central con μ/c₁ y, por iterado, la holgura c₁ del lado activo y −∇Ĵ en componentes normal y
// tangencial a ese lado.
const AGUA = 'var(--a3-agua)', VALIDO = 'var(--a3-valido)', GRIS = 'var(--a3-estrato)', RIEGO = 'var(--a3-riego)';
const ITS = TC2D.iteraciones, OPT = TC2D.optimo, N = ITS.length, CC = TC2D.camino_central;
const PARO = ITS.find(r => r.chi < 1e-4);              // primera iteración con χ < 10⁻⁴
const MU = [...new Set(ITS.map(r => r.mu))];            // μ en el orden en que los usó scipy (= CC)

// Coordenadas: u ∈ [−0.06, 1.14] × [−0.06, 1.08], misma escala en los dos ejes (las elipses no se deforman).
const W = 760, H = 620, S = 500, X0 = 60, Y0 = 590;
const sx = u => X0 + (u + 0.06) * S, sy = u => Y0 - (u + 0.06) * S;
const P = q => [sx(q[0]), sy(q[1])];
const MARCO = [[-0.06, -0.06], [1.14, -0.06], [1.14, 1.08], [-0.06, 1.08]];
const camino = pts => pts.map((q, i) => `${i ? 'L' : 'M'}${sx(q[0]).toFixed(1)},${sy(q[1]).toFixed(1)}`).join(' ') + ' Z';
// Recuadros ampliados: junto al lado acoplado en el paso 5 → 6 (fase 7) y cerca de û (fases 8–9). Zona Z de la figura y
// su lugar en pantalla ZB.
const Z = { u0: 0.505, u1: 0.545, v0: 0.698, v1: 0.738 }, ZB = { x: 492, y: 8, l: 160 };
const Z6 = { u0: 0.548, u1: 0.628, v0: 0.598, v1: 0.678 }, ZB6 = { x: 488, y: 6, l: 166 };

// Curvas de nivel Ĵ = c: elipses con centro en el mínimo libre m, semiejes √(2c) y √(2c/K), eje mayor a th grados.
const NIVELES = [0.02, 0.06, 0.12, 0.2, OPT.J, 0.4, 0.56, 0.76, 1.0, 1.3, 1.65, 2.05, 2.5, 3.11, 3.8];
// lados del polígono: cotas de caja y restricciones acopladas (filas de A)
const LADOS = [
    { a: 0, b: 1, tipo: 'cota' }, { a: 1, b: 2, tipo: 'cota' },
    { a: 2, b: 3, tipo: 'acoplada', et: 'u₁ + u₂ ≤ 1.25' }, { a: 3, b: 4, tipo: 'acoplada', et: '−0.6 u₁ + u₂ ≤ 0.62' },
    { a: 4, b: 0, tipo: 'cota' },
];

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = v => {
    if (v >= 0.01 && v < 10) return String(Number(v.toPrecision(2)));
    const e = Math.floor(Math.log10(v));
    return `${(v / 10 ** e).toFixed(1)}·10${String(e).split('').map(ch => SUP[ch]).join('')}`;
};
const r6 = ITS[5], pp = TC2D.primer_paso, REG = TC2D.regiones, RG = TC2D.reglas;
// Junto al lado (fase 7): paso 5 → 6 (registros 4 → 5), el más pegado al lado acoplado u₁ + u₂ ≤ 1.25.
// gn, gt: componentes de −∇Ĵ normal (hacia afuera) y tangencial al lado; c1: holgura del lado (exportador).
const I5 = ITS[4], I6 = ITS[5];
const angulo = r => Math.atan2(r.gn, Math.abs(r.gt)) * 180 / Math.PI;        // −∇Ĵ con el lado [°]
const EMPUJE = I6.mu * Math.SQRT2 / I5.c1;                                   // |μ ∇c₁ / c₁| en u₅ con el μ del paso
const fmtD = v => (v < 10 ? String(Number(v.toPrecision(2))) : v < 1000 ? v.toFixed(1) : sci(v));

// Tramos de iteraciones de cada fase: registros a..b del optimizador, desde el segundo t0, dt segundos por registro.
const TRAMOS = {
    3: { a: 0, b: 1, t0: 1.1, dt: 1.5 }, 4: { a: 1, b: 2, t0: 0.7, dt: 1.5 }, 5: { a: 2, b: 4, t0: 1.4, dt: 1.1 },
    6: { a: 4, b: 5, t0: 1.3, dt: 1.4 }, 7: { a: 5, b: PARO.k - 1, t0: 0.6, dt: 0.6 },
};
// ecuación principal de cada fase (una por fase)
const EQS = [
    String.raw`p_k=\arg\min_{\|p\|_s\le\Delta_k}\ m_k(p),\qquad m_k(p)=\hat J(u_k)+\nabla\hat J(u_k)^{\!\top}p+\tfrac12\,p^{\!\top}B_k\,p,\qquad u_0\in\mathcal U_{ad}`,
    String.raw`\rho_k=\frac{\hat J(u_k)-\hat J(u_k+p_k)}{m_k(0)-m_k(p_k)},\qquad u_{k+1}=\begin{cases}u_k+p_k&\rho_k>\eta\\ u_k&\text{si no, y }\Delta\downarrow\end{cases}`,
    String.raw`\min_{u}\ \hat J(u)-\mu\sum_{i}\log c_i(u),\qquad \mu\leftarrow\mu/5\ \text{al resolver cada subproblema}`,
    String.raw`\lambda_i\,s_i=\mu\ \xrightarrow{\ \mu\to0\ }\ \lambda_i\,c_i(\hat u)=0,\qquad c_1\approx\mu/\lambda`,
    String.raw`\chi(u_k)=\big\|\,u_k-P_{\mathcal U_{ad}}\big(u_k-\nabla\hat J(u_k)\big)\big\|_\infty<10^{-4}`,
];
const FASES = [
    { n: 'Modelo y paso', dur: 3.0,
      que: <>Evaluar <InlineMath math="\hat J" /> cuesta una simulación, así que cerca de <InlineMath math="u_k" /> se aproxima con un modelo
          cuadrático <InlineMath math="m_k" />: gradiente del adjunto y curvatura <InlineMath math="B_k" /> (BFGS). El paso minimiza{' '}
          <InlineMath math="m_k" /> solo dentro de la región de confianza <InlineMath math="\|p\|\le\Delta" />, donde el modelo es fiable.</>,
      fig: <>En <InlineMath math="u_0" /> la región (punteada) es pequeña y el primer paso llega a su borde.</>,
      queD: <>Cada evaluación de <InlineMath math="\hat J" /> es una simulación, así que cerca de <InlineMath math="u_k" /> se sustituye por un
          modelo cuadrático <InlineMath math="m_k" />, hecho con el gradiente (un directo y un adjunto) y una curvatura <InlineMath math="B_k" />{' '}
          aprendida de gradientes anteriores (BFGS). El paso minimiza <InlineMath math="m_k" /> dentro de la región de confianza{' '}
          <InlineMath math="\|p\|_s\le\Delta" />: el modelo solo se cree cerca de <InlineMath math="u_k" />.</>,
      figD: <>La región de <InlineMath math="u_0" /> (Δ₀ = 1) es una elipse pequeña porque <InlineMath math="u_0" /> está cerca de las cotas: la
          norma cuenta el cambio relativo de cada holgura. El primer paso llega a su borde; la flecha gris, <InlineMath math="-\nabla\hat J" />,
          no es la dirección del paso.</>,
      d: <>Se parte de un punto admisible <InlineMath math="u_0" /> (en las corridas, el caudal estándar con <InlineMath math="z_p=-600" /> m, llevado
          al interior). <InlineMath math="\nabla\hat J=\partial_uJ+(\partial_ue)^*\psi" /> sale de una resolución adjunta; aquí{' '}
          <InlineMath math="\hat J" /> es cuadrático y el gradiente es analítico. El gradiente no es la dirección del paso: con él y con la
          curvatura BFGS <InlineMath math="B_k" /> se arma el modelo <InlineMath math="m_k" />, y el paso lo minimiza con{' '}
          <InlineMath math="\|p\|_s\le\Delta" />, <InlineMath math="\Delta_0=1" />: la región donde el modelo es fiable. La norma cuenta también el
          cambio relativo de cada holgura <InlineMath math="s_i=c_i(u)" />: junto a las cotas <InlineMath math="u\ge0" /> (holguras{' '}
          {pp.holguras_x0[0]} y {pp.holguras_x0[1]}) la región es una elipse pequeña (semiejes {REG[0].semiejes[0].toFixed(2)} y{' '}
          {REG[0].semiejes[1].toFixed(2)}) y el primer paso, que llega a su borde, mide {pp.norma.toFixed(2)}.</> },
    { n: 'Aceptar o rechazar', dur: 2.6,
      que: <>El modelo es una aproximación: se simula <InlineMath math="u_k+p_k" /> y <InlineMath math="\rho" /> compara lo que bajó{' '}
          <InlineMath math="\hat J" /> con lo que predijo el modelo. <InlineMath math="\rho\approx1" />: acertó, se acepta y Δ crece.{' '}
          <InlineMath math="\rho\approx0" />: falló, se rechaza y Δ baja.</>,
      fig: <><InlineMath math={`\\rho=${ITS[1].rho.toFixed(2)}`} />: se acepta y el radio pasa de 1 a {fmtD(ITS[1].delta_nuevo)}, que cubre toda la
          figura.</>,
      queD: <>El modelo puede equivocarse, así que cada paso se comprueba simulando <InlineMath math="u_k+p_k" />: <InlineMath math="\rho" /> =
          reducción real / reducción predicha. <InlineMath math="\rho" /> grande: el modelo acertó, se acepta y Δ crece. Casi cero o negativo:
          falló, se queda en <InlineMath math="u_k" /> y Δ baja. Acepte o no, BFGS aprende curvatura de la diferencia de gradientes.</>,
      figD: <><InlineMath math={`\\rho_1=${ITS[1].rho.toFixed(2)}`} />: se acepta y Δ ← máx(7‖p‖, Δ) = {fmtD(ITS[1].delta_nuevo)}, que cubre toda la
          figura; el segundo paso ya lo decide el mínimo del modelo (<InlineMath math="\hat J" />: {ITS[1].J.toFixed(2)} → {ITS[2].J.toFixed(2)}).
          En este ejemplo no se rechazó ningún paso.</>,
      d: <><InlineMath math="\rho" /> = reducción real / reducción predicha por el modelo. Con{' '}
          <InlineMath math={`\\rho_1=${ITS[1].rho.toFixed(2)}\\ge${RG.rho_grande}`} /> el modelo es fiable y{' '}
          <InlineMath math={`\\Delta\\leftarrow\\max(${RG.crece_grande}\\|p\\|,\\Delta)=${fmtD(ITS[1].delta_nuevo)}`} />: la región
          cubre ya toda la figura y el segundo paso lo decide el mínimo del modelo (<InlineMath math="\hat J" /> baja de{' '}
          {ITS[1].J.toFixed(2)} a {ITS[2].J.toFixed(2)}). Si <InlineMath math="\rho<10^{-8}" />, el paso se rechaza y{' '}
          <InlineMath math="\Delta" /> se reduce: así se corrige avanzar demasiado. Un <InlineMath math="\Delta" /> demasiado pequeño no
          da pasos malos, sino muchos y lentos. Aquí no se rechazó ninguno. En cada punto evaluado (aceptado o no) la BFGS se actualiza con{' '}
          <InlineMath math="(p,\ \nabla\hat J(u_k+p)-\nabla\hat J(u_k))" />: la curvatura se aprende de los gradientes, sin Hessiana.</> },
    { n: 'Barrera μ', dur: 4.0,
      que: <>Para no salir nunca de <InlineMath math="\mathcal U_{ad}" />, el modelo no es de <InlineMath math="\hat J" /> sino de{' '}
          <InlineMath math="\hat J-\mu\sum_i\log s_i" />, con <InlineMath math="s_i" /> la holgura de cada restricción. El logaritmo se
          dispara junto al borde, así que su mínimo ◇ queda dentro.</>,
      fig: <>El iterado persigue el ◇ de μ = 0.1; al alcanzarlo, μ ← μ/5 y el ◇ se acerca al borde.</>,
      queD: <>Para que ningún iterado salga de <InlineMath math="\mathcal U_{ad}" />, el modelo no es de <InlineMath math="\hat J" /> sino de la
          función con barrera <InlineMath math="\hat J-\mu\sum_i\log s_i" />, con <InlineMath math="s_i=c_i(u)" /> la holgura de la restricción{' '}
          <InlineMath math="i" /> (lo que falta para su borde). Como <InlineMath math="-\log s_i\to+\infty" /> cuando{' '}
          <InlineMath math="s_i\to0" />, su mínimo ◇ está dentro del conjunto, más lejos del borde cuanto mayor es μ. Los pasos persiguen
          ese ◇; resuelto el subproblema, μ ← μ/5.</>,
      figD: <>El iterado 3 llega junto al ◇ de μ = 0.1. En la iteración 4 no se mueve: solo baja μ a 0.02 (y Δ se multiplica por 5). El paso 5
          persigue el nuevo ◇, más cerca del lado <InlineMath math="u_1+u_2\le1.25" />.</>,
      d: <>Para cada μ, <InlineMath math="\hat J-\mu\sum\log s_i" /> tiene un mínimo dentro del conjunto (◇): el logaritmo crece sin
          cota cuando una holgura <InlineMath math="s_i\to0" />, así que el borde no se alcanza. Al bajar μ el ◇ se acerca al borde:
          es el <i>camino central</i>. El iterado 3 ya está junto al ◇ de μ = 0.1; en la iteración 4 no se mueve, solo baja μ a
          0.02 (y <InlineMath math="\Delta" /> se multiplica por 5), y el paso 5 persigue el nuevo ◇.</> },
    { n: 'μ → 0', dur: 0.6 + 0.6 * (PARO.k - 1 - 5) + 0.6,
      que: <>Se repite: pasos hacia el ◇ del μ actual y μ ← μ/5. Cada μ menor deja acercarse más al borde; los ◇ forman el{' '}
          <i>camino central</i>, que termina en el óptimo <InlineMath math="\hat u" />.</>,
      fig: <>Junto al lado activo el paso se vuelve casi paralelo a él: <InlineMath math="-\nabla\hat J" /> apunta hacia afuera y la barrera frena
          esa parte.</>,
      queD: <>Se alternan pasos hacia el ◇ del μ vigente y μ ← μ/5. En el camino central la holgura del lado activo es{' '}
          <InlineMath math="c_1\approx\mu/\lambda" />: cada μ menor deja acercarse más al borde y los ◇ terminan en <InlineMath math="\hat u" />.
          Junto al lado, <InlineMath math="-\nabla\hat J" /> apunta casi hacia afuera y la barrera empuja hacia adentro: el paso queda casi
          paralelo al lado.</>,
      figD: <>Recuadro ×8: el iterado avanza pegado al lado <InlineMath math="u_1+u_2\le1.25" />; la holgura baja de {sci(r6.c1)} a {sci(PARO.c1)}{' '}
          y χ de {sci(r6.chi)} a {sci(PARO.chi)}.</>,
      d: <>Se alternan μ ← μ/5 y un paso. La barrera deja acercarse hasta <InlineMath math="c_1\approx\mu/\lambda" /> ({sci(r6.c1)} →{' '}
          {sci(PARO.c1)}) y la componente tangencial de <InlineMath math="-\nabla\hat J" />, la única que aún baja{' '}
          <InlineMath math="\hat J" /> sin salir del conjunto, se anula ({sci(Math.abs(r6.gt))} → {sci(Math.abs(PARO.gt))}). χ baja de{' '}
          {sci(r6.chi)} a {sci(PARO.chi)}: en la iteración {PARO.k}, <InlineMath math="\chi<10^{-4}" /> y aquí se pararía (recuadro
          ampliado). Junto al lado activo, <InlineMath math="-\nabla\hat J" /> apunta casi hacia afuera ({Math.round(angulo(I5))}° en{' '}
          <InlineMath math="u_5" />); la barrera suma <InlineMath math="-\mu\nabla c_1/c_1" /> hacia adentro y curvatura{' '}
          <InlineMath math="\mu/c_1^2" /> en la normal, así que el paso 5 → 6 forma {Math.round(I6.angulo_lado)}° con el lado y conserva la
          distancia (<InlineMath math="c_1" />: {I5.c1.toFixed(3)} → {I6.c1.toFixed(3)}).</> },
    { n: 'Parada: χ', dur: 2.2,
      que: <>χ mide cuánto movería a <InlineMath math="u_k" /> un paso de gradiente proyectado sobre <InlineMath math="\mathcal U_{ad}" />. Si χ = 0,
          ninguna dirección admisible baja <InlineMath math="\hat J" />: es el óptimo (KKT). Se para con <InlineMath math="\chi<10^{-4}" />.</>,
      fig: <>En <InlineMath math="\hat u" />, <InlineMath math="-\nabla\hat J" /> es perpendicular al lado activo y apunta hacia afuera.</>,
      queD: <>χ mide cuánto se movería <InlineMath math="u_k" /> con un paso de gradiente proyectado: bajar por <InlineMath math="-\nabla\hat J" /> y
          volver a <InlineMath math="\mathcal U_{ad}" />. Si χ = 0, ni la dirección de máximo descenso baja <InlineMath math="\hat J" /> sin salir
          del conjunto: <InlineMath math="u_k" /> cumple KKT. No usa multiplicadores ni simulaciones extra.</>,
      figD: <>En <InlineMath math="\hat u" /> la curva de nivel verde toca el lado activo y <InlineMath math="-\nabla\hat J(\hat u)=\lambda a" /> es
          perpendicular a él, hacia afuera, con <InlineMath math={`\\lambda=${OPT.lambda_lin[0].toFixed(2)}\\ge0`} />, el límite de μ/c₁ en el
          camino central ({CC.slice(0, 3).map(c => c.mu_c1.toFixed(2)).join(', ')}, …). χ &lt; 10⁻⁴ en la iteración {PARO.k}.</>,
      d: <>χ mide cuánto se movería <InlineMath math="u_k" /> con un paso de gradiente proyectado: es cero si y solo si <InlineMath math="u_k" />{' '}
          cumple KKT. En <InlineMath math="\hat u" /> la curva de nivel toca el lado activo y <InlineMath math="-\nabla\hat J(\hat u)=\lambda a" /> es
          perpendicular a él, hacia afuera: no queda dirección admisible que baje <InlineMath math="\hat J" />. El multiplicador es el
          límite de <InlineMath math="\mu/c_1" /> en el camino central ({CC.slice(0, 4).map(c => c.mu_c1.toFixed(2)).join(', ')}, …
          → <InlineMath math={`\\lambda=${OPT.lambda_lin[0].toFixed(2)}`} />): la complementariedad perturbada{' '}
          <InlineMath math="\lambda_1s_1=\mu" /> que con μ → 0 da <InlineMath math="\lambda_1c_1=0" />. Aquí χ &lt; 10⁻⁴ en la iteración {PARO.k}.</> },
];
// fase de la figura (0…8) y su tiempo local a partir de la fase de la lámina (0…5): la lámina empieza en la fase 3 de la
// figura (el conjunto, las curvas de nivel, u₀ y −∇Ĵ ya dibujados; el conjunto y por qué no proyectar están en la anterior)
// El algoritmo en seis líneas (29-nov, para seguir la lámina): cada fase resalta las líneas que muestra la figura.
const ALGORITMO = [
    <>Inicio: <InlineMath math="u_0\in\mathcal U_{ad}" /> interior, <InlineMath math="\mu=0.1" />, <InlineMath math="\Delta=1" /></>,
    <><InlineMath math="\nabla\hat J(u_k)" /> (directo + adjunto) y <InlineMath math="B_k" /> (BFGS)</>,
    <>Paso: mínimo del modelo con barrera en <InlineMath math="\|p\|\le\Delta" /></>,
    <><InlineMath math="\rho_k" />: aceptar o rechazar <InlineMath math="u_k+p_k" />; ajustar <InlineMath math="\Delta" /></>,
    <>Subproblema de este μ resuelto: <InlineMath math="\mu\leftarrow\mu/5" /></>,
    <>Repetir 2–5 hasta <InlineMath math="\chi(u_k)<10^{-4}" /></>,
];
const ACTIVAS = [[0, 1, 2], [3], [2, 4], [4], [5]];
function Algoritmo({ fase, pub }) {
    return (
        <ol style={{ margin: '0 0 10px', padding: '6px 10px 6px 32px', border: '1px solid var(--a3-filete, #C9D3DB)', borderRadius: 6,
                     fontSize: pub ? 18 : 16, lineHeight: 1.3, color: 'var(--sl-muted)', whiteSpace: 'nowrap' }}>
            {ALGORITMO.map((t, k) => {
                const act = ACTIVAS[fase].includes(k);
                return (
                    <li key={k} style={{ padding: '1px 6px', margin: 0, borderRadius: 4, color: act ? 'var(--sl-text)' : 'var(--sl-muted)',
                                         background: act ? 'color-mix(in srgb, var(--sl-accent) 13%, transparent)' : 'transparent', fontWeight: act ? 500 : 400 }}>
                        {t}
                    </li>
                );
            })}
        </ol>
    );
}
// Explicación de la fase en dos partes: qué hace el método (el porqué) y qué se ve en la figura
const ROTULO = { fontFamily: 'var(--a3-sans)', fontWeight: 600, fontSize: '0.8em', color: 'var(--sl-accent)', letterSpacing: '0.02em' };
function Explicacion({ f, pub }) {
    return (
        <div style={{ fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: pub ? 1.38 : 1.32 }}>
            <p style={{ margin: 0 }}><span style={ROTULO}>QUÉ HACE · </span>{pub ? f.que : f.queD}</p>
            <p style={{ margin: '8px 0 0' }}><span style={ROTULO}>EN LA FIGURA · </span>{pub ? f.fig : f.figD}</p>
        </div>
    );
}
const FIGS = [3, 4, 5, 7, 8];          // 29-nov: la fase 6 de la figura («junto al borde») queda en las notas de «μ → 0»
const figura = (fase, l) => [FIGS[fase], l];
const DURF = Array.from({ length: 9 }, (_, k) => (FIGS.includes(k) ? FASES[FIGS.indexOf(k)].dur : k === 6 ? 3.0 : 1));
const FIN = 8;                 // última fase de la figura (óptimo y KKT)

// Posición en el registro del optimizador (real, con fracción) para la fase y el tiempo local.
function posicion(fase, l) {
    if (fase >= FIN) return N - 1;
    const tr = TRAMOS[fase];
    if (!tr) return 0;
    return tr.a + Math.min(tr.b - tr.a, Math.max(0, (l - tr.t0) / tr.dt));
}
// μ vigente en el registro k (índice) y su punto del camino central
const centro = k => CC[MU.indexOf(ITS[k].mu)];

// Flecha de dirección (solo dirección: largo fijo en pantalla) desde q con vector v en coordenadas u.
function Flecha({ q, v, largo = 70, color = GRIS, ancho = 2.2, trazo, id = 'tc-gris' }) {
    const n = Math.hypot(v[0], v[1]) || 1, [x, y] = P(q);
    return <line x1={x} y1={y} x2={x + largo * v[0] / n} y2={y - largo * v[1] / n} stroke={color} strokeWidth={ancho}
                 strokeDasharray={trazo} markerEnd={`url(#${id})`} />;
}

// Recuadro ampliado de la zona Z en la caja B: rayado exterior, lados, camino central, trayectoria e iterados; `extra`
// dibuja encima con las coordenadas del recuadro (zx, zy).
function Recuadro({ id, Z, B, op, traza, pasos, ccAct, conCC, rotulo, arriba, extra }) {
    const zx = u => B.x + (u - Z.u0) / (Z.u1 - Z.u0) * B.l, zy = v => B.y + (Z.v1 - v) / (Z.v1 - Z.v0) * B.l;
    const ruta = pts => pts.map((q, k) => `${k ? 'L' : 'M'}${zx(q[0]).toFixed(1)},${zy(q[1]).toFixed(1)}`).join(' ') + ' Z';
    return (
        <g opacity={op} style={{ fontFamily: 'var(--a3-sans)', fill: GRIS }}>
            <defs><clipPath id={id}><rect x={B.x} y={B.y} width={B.l} height={B.l} /></clipPath></defs>
            <rect x={sx(Z.u0)} y={sy(Z.v1)} width={sx(Z.u1) - sx(Z.u0)} height={sy(Z.v0) - sy(Z.v1)} fill="none" stroke={GRIS} strokeWidth="1.4" />
            <line x1={sx(Z.u1)} y1={sy(Z.v1)} x2={B.x} y2={B.y + B.l} stroke={GRIS} strokeWidth="1" strokeDasharray="3 3" />
            <rect x={B.x} y={B.y} width={B.l} height={B.l} fill="var(--sl-bg)" stroke={GRIS} strokeWidth="1.4" />
            <g clipPath={`url(#${id})`}>
                <path d={ruta([[-1, -1], [2, -1], [2, 2], [-1, 2]]) + ' ' + ruta(TC2D.poligono)} fillRule="evenodd" fill="url(#tc-rayas)" />
                {LADOS.map(({ a, b, tipo }, k) => {
                    const q1 = TC2D.poligono[a], q2 = TC2D.poligono[b];
                    return <line key={k} x1={zx(q1[0])} y1={zy(q1[1])} x2={zx(q2[0])} y2={zy(q2[1])}
                                 stroke={tipo === 'acoplada' ? RIEGO : AGUA} strokeWidth={tipo === 'acoplada' ? 2.6 : 2} />;
                })}
                {conCC && <polyline points={CC.map(c => `${zx(c.x[0])},${zy(c.x[1])}`).join(' ')} fill="none" stroke={GRIS} strokeWidth="1.4" strokeDasharray="3 4" />}
                {conCC && CC.map(c => {
                    const on = c === ccAct;
                    return <path key={c.mu} d={`M${zx(c.x[0])},${zy(c.x[1]) - 6} l6,6 l-6,6 l-6,-6 z`} fill={on ? RIEGO : 'var(--sl-bg)'} stroke={on ? RIEGO : GRIS} strokeWidth="1.5" />;
                })}
                <polyline points={traza.map(q => `${zx(q[0])},${zy(q[1])}`).join(' ')} fill="none" stroke={AGUA} strokeWidth="2" />
                {pasos.map(r => <circle key={r.k} cx={zx(r.x[0])} cy={zy(r.x[1])} r="3.5" fill={AGUA} />)}
                {extra && extra(zx, zy)}
            </g>
            <text x={arriba ? B.x + B.l - 6 : B.x + 6} y={arriba ? B.y + 20 : B.y + B.l - 8} textAnchor={arriba ? 'end' : 'start'}
                  style={{ ...halo, fontSize: 'inherit' }}>{rotulo}</text>
        </g>
    );
}

// Flecha en el recuadro: desde (x, y) en pantalla, vector v en coordenadas u (y hacia arriba), largo en píxeles.
function FlechaZ({ x, y, v, largo, color, id, trazo }) {
    const n = Math.hypot(v[0], v[1]) || 1;
    return <line x1={x} y1={y} x2={x + largo * v[0] / n} y2={y - largo * v[1] / n} stroke={color} strokeWidth="2.4"
                 strokeDasharray={trazo} markerEnd={`url(#${id})`} />;
}

function Figura({ fase, P: avance, l }) {
    const pub = usePublica();
    const fs = pub ? 21 : 18;
    const fN = suave(avance(1));
    const t = posicion(fase, l), i = Math.floor(t), fr = suave(t - i);
    const sig = ITS[Math.min(N - 1, i + 1)];
    const actual = [lerp(ITS[i].x[0], sig.x[0], fr), lerp(ITS[i].x[1], sig.x[1], fr)];
    const traza = [...ITS.slice(0, i + 1).map(r => r.x), actual];
    const kAct = Math.min(N - 1, Math.round(t)), barrera = fase >= 5 && fase < FIN && ITS[kAct].tipo === 'barrera' && Math.abs(t - kAct) < 0.35;
    const verCC = fase >= 5, fCC = fase === 5 ? suave(Math.min(1, l / 1.2)) : 1;
    const ccAct = centro(kAct);
    const verZ = fase >= 7, fZ = fase === 7 ? suave(Math.min(1, l / 0.6)) : 1;
    const [ox, oy] = P(OPT.x);
    // región de confianza en u₀ (fases 4–5) y curva de nivel por u₀ con el ángulo recto de −∇Ĵ (fase 3)
    const fR = fase === 3 ? suave(Math.min(1, l / 1.0)) : fase === 4 ? 0.45 : 0;
    const [x0s, y0s] = P(TC2D.x0), g0 = ITS[0].g, n0 = Math.hypot(g0[0], g0[1]);
    const vs = [-g0[0] / n0, g0[1] / n0], ts = [-vs[1], vs[0]];          // −∇Ĵ y su perpendicular, en pantalla
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            <defs>
                <marker id="tc-gris" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0,0 L10,5 L0,10 z" fill={GRIS} />
                </marker>
                <marker id="tc-agua" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M0,0 L10,5 L0,10 z" fill={AGUA} />
                </marker>
                <marker id="tc-valido" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M0,0 L10,5 L0,10 z" fill={VALIDO} />
                </marker>
                <marker id="tc-riego" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M0,0 L10,5 L0,10 z" fill={RIEGO} />
                </marker>
                <pattern id="tc-rayas" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="12" stroke={GRIS} strokeOpacity="0.35" strokeWidth="2" />
                </pattern>
                <clipPath id="tc-marco"><path d={camino(MARCO)} /></clipPath>
            </defs>
            {/* fuera de U_ad: rayado (marco menos polígono, regla par-impar) */}
            <path d={camino(MARCO) + ' ' + camino(TC2D.poligono)} fillRule="evenodd" fill="url(#tc-rayas)" opacity={suave(avance(0))} />
            <path d={camino(TC2D.poligono)} fill={AGUA} fillOpacity={0.09 * suave(avance(0))} />
            {/* curvas de nivel; en la fase 3, la que pasa por u₀ */}
            <g clipPath="url(#tc-marco)">
                {NIVELES.map((c, k) => {
                    const op = tramo(fN, k / NIVELES.length * 0.7, k / NIVELES.length * 0.7 + 0.3);
                    const ver = c === OPT.J && fase >= FIN;
                    return <ellipse key={c} cx={sx(TC2D.m[0])} cy={sy(TC2D.m[1])} rx={Math.sqrt(2 * c) * S} ry={Math.sqrt(2 * c / TC2D.K) * S}
                                    transform={`rotate(${-TC2D.th} ${sx(TC2D.m[0])} ${sy(TC2D.m[1])})`} fill="none"
                                    stroke={ver ? VALIDO : GRIS} strokeWidth={ver ? 2.6 : 1.3} strokeOpacity={ver ? 0.9 : 0.5 * op}
                                    strokeDasharray={ver ? undefined : '5 4'} />;
                })}
                {fase === 2 && (
                    <ellipse cx={sx(TC2D.m[0])} cy={sy(TC2D.m[1])} rx={Math.sqrt(2 * ITS[0].J) * S} ry={Math.sqrt(2 * ITS[0].J / TC2D.K) * S}
                             transform={`rotate(${-TC2D.th} ${sx(TC2D.m[0])} ${sy(TC2D.m[1])})`} fill="none" stroke={AGUA}
                             strokeWidth="2.4" strokeOpacity={0.85 * suave(Math.min(1, l / 0.8))} />
                )}
            </g>
            {/* lados del polígono */}
            {LADOS.map(({ a, b, tipo }, k) => {
                const [x1, y1] = P(TC2D.poligono[a]), [x2, y2] = P(TC2D.poligono[b]);
                const f = suave(tramo(avance(0), k / 5 * 0.6, k / 5 * 0.6 + 0.4));
                return <line key={k} x1={x1} y1={y1} x2={lerp(x1, x2, f)} y2={lerp(y1, y2, f)}
                             stroke={tipo === 'acoplada' ? RIEGO : AGUA} strokeWidth={tipo === 'acoplada' ? 3.4 : 2.4} strokeLinecap="round" />;
            })}
            <g style={{ fontFamily: 'var(--a3-sans)', fontSize: fs, ...halo }} opacity={suave(tramo(avance(0), 0.6, 1))}>
                <text x={sx(0.93)} y={sy(0.42)} transform={`rotate(45 ${sx(0.93)} ${sy(0.42)})`} textAnchor="middle" style={{ fill: RIEGO }}>{LADOS[2].et}</text>
                <text x={sx(0.17)} y={sy(0.8)} transform={`rotate(-31 ${sx(0.17)} ${sy(0.8)})`} textAnchor="middle" style={{ fill: RIEGO }}>{LADOS[3].et}</text>
                <text x={sx(0.5)} y={sy(-0.045)} textAnchor="middle" style={{ fill: AGUA }}>cotas 0 ≤ u₁, u₂ ≤ 1</text>
                <text x={sx(0.2)} y={sy(0.45)} textAnchor="middle" style={{ fill: AGUA, fontSize: fs + 8, fontStyle: 'italic' }}>U<tspan dy="7" fontSize={fs - 2}>ad</tspan></text>
                <text x={sx(0.12)} y={sy(1.0)} textAnchor="middle" style={{ fill: GRIS }}>no admisible</text>
            </g>
            {/* mínimo libre */}
            {fase >= 1 && (
                <g opacity={tramo(avance(1), 0.5, 1)} style={{ fontFamily: 'var(--a3-sans)', fontSize: fs - 1, fill: GRIS, ...halo }}>
                    <path d={`M${sx(TC2D.m[0]) - 8},${sy(TC2D.m[1]) - 8} l16,16 m0,-16 l-16,16`} stroke={GRIS} strokeWidth="2.6" />
                    <text x={sx(TC2D.m[0]) + 14} y={sy(TC2D.m[1]) + 24}>mínimo de Ĵ</text>
                    <text x={sx(TC2D.m[0]) + 14} y={sy(TC2D.m[1]) + 46}>(no admisible)</text>
                </g>
            )}
            {/* región de confianza del primer paso: ‖d‖² + Σ(∇cᵢ·d / cᵢ(u₀))² ≤ Δ₀² (exportada de las fórmulas de scipy) */}
            {fR > 0 && (
                <g opacity={fR}>
                    <path d={REG[0].borde.map((q, k) => `${k ? 'L' : 'M'}${sx(q[0]).toFixed(1)},${sy(q[1]).toFixed(1)}`).join(' ') + ' Z'}
                          fill={AGUA} fillOpacity="0.12" stroke={AGUA} strokeWidth="1.8" strokeDasharray="5 3" />
                    {fase === 3 && (
                        <text x={sx(0.25)} y={sy(0.02)} style={{ ...eje, fontSize: fs - 2, fill: AGUA, ...halo }}>
                            región de confianza, Δ₀ = {fmtD(REG[0].delta)}
                        </text>
                    )}
                </g>
            )}
            {fase === 4 && (
                <text x={sx(0.27)} y={sy(0.13)} style={{ ...eje, fontSize: fs - 2, fill: AGUA, ...halo }} opacity={suave(Math.min(1, l / 0.6))}>
                    Δ = {fmtD(REG[1].delta)}: cubre toda la figura
                </text>
            )}
            {/* camino central: mínimo de cada subproblema de barrera (◇); el del μ vigente, relleno */}
            {verCC && (
                <g style={{ fontFamily: 'var(--a3-sans)', fontSize: fs - 3, fill: GRIS, ...halo }}>
                    <polyline points={CC.slice(0, Math.max(2, Math.ceil(fCC * CC.length))).map(c => P(c.x).join(',')).join(' ')}
                              fill="none" stroke={GRIS} strokeWidth="1.8" strokeDasharray="3 4" />
                    {CC.map((c, k) => {
                        const [x, y] = P(c.x), on = c === ccAct && fase < FIN;
                        return k / CC.length <= fCC && (
                            <path key={c.mu} d={`M${x},${y - 7} l7,7 l-7,7 l-7,-7 z`} fill={on ? RIEGO : 'var(--sl-bg)'} stroke={on ? RIEGO : GRIS} strokeWidth="1.8" />
                        );
                    })}
                    {fase < FIN && fase !== 6 && (
                        <text x={sx(ccAct.x[0]) + 16} y={sy(ccAct.x[1]) + 6} style={{ fill: RIEGO }} opacity={fCC}>
                            ◇ μ = {sci(ccAct.mu)}
                        </text>
                    )}
                </g>
            )}
            {/* trayectoria real */}
            {fase >= 2 && (
                <g>
                    <path d={traza.map((q, k) => `${k ? 'L' : 'M'}${sx(q[0])},${sy(q[1])}`).join(' ')} fill="none" stroke={AGUA} strokeWidth="2.6" />
                    {ITS.slice(0, i + 1).filter(r => r.tipo !== 'barrera').map(r => <circle key={r.k} cx={sx(r.x[0])} cy={sy(r.x[1])} r="4.5" fill={AGUA} />)}
                    <circle cx={x0s} cy={y0s} r="9" fill="var(--sl-bg)" stroke={AGUA} strokeWidth="3" />
                    <text x={x0s + 14} y={y0s + 26} style={{ ...eje, fontSize: fs, fill: AGUA, ...halo }}>u₀</text>
                    {fase === 2 && <Flecha q={TC2D.x0} v={g0.map(x => -x)} largo={110 * suave(avance(2))} />}
                    {fase === 2 && avance(2) > 0.5 && (
                        <g opacity={suave(tramo(avance(2), 0.5, 0.8))}>
                            {/* ángulo recto entre −∇Ĵ(u₀) y la tangente a la curva de nivel */}
                            <path d={`M${x0s + 16 * ts[0]},${y0s + 16 * ts[1]} l${16 * vs[0]},${16 * vs[1]} l${-16 * ts[0]},${-16 * ts[1]}`}
                                  fill="none" stroke={GRIS} strokeWidth="1.8" />
                            <text x={x0s + 70} y={y0s - 70} style={{ ...eje, fontSize: fs, ...halo }}>−∇Ĵ(u₀)</text>
                        </g>
                    )}
                    {(fase === 3 || fase === 4) && (
                        <g>
                            <Flecha q={ITS[i].x} v={ITS[i].g.map(x => -x)} largo={80} trazo="6 4" />
                            {i < N - 1 && <line x1={sx(ITS[i].x[0])} y1={sy(ITS[i].x[1])} x2={sx(sig.x[0])} y2={sy(sig.x[1])} stroke={AGUA}
                                                strokeWidth="2" strokeOpacity="0.45" markerEnd="url(#tc-agua)" />}
                            <text x={sx(ITS[i].x[0]) - 14} y={sy(ITS[i].x[1]) - 14} textAnchor="end" style={{ ...eje, fontSize: fs - 3, ...halo }}>−∇Ĵ</text>
                        </g>
                    )}
                    {fase >= 3 && fase < FIN && (
                        <circle cx={sx(actual[0])} cy={sy(actual[1])} r={barrera ? 15 : 7} fill={barrera ? 'none' : AGUA}
                                stroke={barrera ? RIEGO : 'none'} strokeWidth="3" />
                    )}
                </g>
            )}
            {/* óptimo y condición KKT */}
            {fase >= FIN && (
                <g opacity={suave(avance(FIN))} style={{ fontFamily: 'var(--a3-sans)', fontSize: fs, ...halo }}>
                    <Flecha q={OPT.x} v={OPT.g.map(x => -x)} largo={105} color={VALIDO} ancho={3} id="tc-valido" />
                    {/* ángulo recto entre el lado activo (e) y la normal exterior (n), en pantalla */}
                    <path d={`M${ox - 9},${oy - 9} l9,-9 l9,9`} fill="none" stroke={VALIDO} strokeWidth="1.6" opacity="0.8" />
                    <circle cx={ox} cy={oy} r="9" fill={VALIDO} />
                    <text x={ox - 16} y={oy + 30} textAnchor="end" style={{ fill: VALIDO, fontSize: fs + 2 }}>û</text>
                    <text x={ox + 66} y={oy - 112} textAnchor="end" style={{ fill: VALIDO }}>−∇Ĵ(û) = λ a</text>
                    <text x={ox + 66} y={oy - 88} textAnchor="end" style={{ fill: VALIDO }}>λ = {OPT.lambda_lin[0].toFixed(2)} ≥ 0</text>
                </g>
            )}
            {/* junto al lado acoplado (fase 7): −∇Ĵ(u₅) y el empuje de la barrera a la misma escala; el paso real 5 → 6 */}
            {fase === 6 && (
                <g style={{ fontSize: fs - 4 }}>
                <Recuadro id="tc-zoom-borde" Z={Z6} B={ZB6} op={suave(Math.min(1, l / 0.6))} traza={traza} pasos={ITS.slice(0, i + 1).filter(r => r.tipo === 'paso')}
                          conCC ccAct={ccAct} arriba rotulo={`×${Math.round(ZB6.l / (sx(Z6.u1) - sx(Z6.u0)))} junto al lado`}
                          extra={(zx, zy) => {
                              const x5 = zx(I5.x[0]), y5 = zy(I5.x[1]), x6 = zx(I6.x[0]), y6 = zy(I6.x[1]), gl = 58;
                              const f = suave(tramo(l, 0.4, 1.1)), fp = t >= 4.97 ? 1 : 0;
                              return (
                                  <g opacity={f} style={{ fontSize: fs - 4, ...halo }}>
                                      <FlechaZ x={x5} y={y5} v={I5.g.map(x => -x)} largo={gl} color={GRIS} id="tc-gris" />
                                      <FlechaZ x={x5} y={y5} v={[-1, -1]} largo={gl * EMPUJE / Math.hypot(I5.gn, I5.gt)} color={RIEGO} id="tc-riego" />
                                      <line x1={x5} y1={y5} x2={x6} y2={y6} stroke={AGUA} strokeWidth="2.6" markerEnd="url(#tc-agua)" opacity={fp} />
                                      <text x={x5 + 14} y={y5 - gl + 2} style={{ fill: GRIS }}>−∇Ĵ</text>
                                      <text x={x5 - 32} y={y5 + 46} textAnchor="end" style={{ fill: RIEGO }}>barrera</text>
                                      <text x={x6 - 8} y={y6 - 10} textAnchor="end" style={{ fill: AGUA }} opacity={fp}>paso</text>
                                  </g>
                              );
                          }} />
                </g>
            )}
            {/* recuadro ampliado cerca de û: lado activo, camino central e iterados */}
            {verZ && (
                <g style={{ fontSize: fs - 4 }}>
                    <Recuadro id="tc-zoom-opt" Z={Z} B={ZB} op={fZ} traza={traza} pasos={ITS.slice(0, i + 1).filter(r => r.tipo === 'paso')}
                              conCC ccAct={fase < FIN ? ccAct : null} rotulo={`×${Math.round(ZB.l / (sx(Z.u1) - sx(Z.u0)))} cerca de û`}
                              extra={(zx, zy) => fase >= FIN && <circle cx={zx(OPT.x[0])} cy={zy(OPT.x[1])} r="6" fill={VALIDO} />} />
                </g>
            )}
            <text x={W - 6} y={H - 4} textAnchor="end" style={{ ...eje, fontSize: pub ? 16 : 14 }}>
                ilustración 2D · iterados reales de trust-constr (SciPy {TC2D.scipy})
            </text>
        </svg>
    );
}

// Registro del optimizador en la fase: una fila por iteración, la fila en curso resaltada. Columnas según lo que explica la
// fase: radio Δ y cociente ρ en los primeros pasos, χ y μ con la barrera, holgura c₁ y ángulos con el lado junto al borde.
const QUE = r => (r.tipo === 'inicio' ? 'inicio' : r.tipo === 'barrera' ? 'μ ÷ 5' : 'paso');
const COL_PASOS = { cab: ['it', 'Ĵ', 'Δ', 'ρ', 'Δ nuevo'],
                    val: r => [r.k, r.J.toFixed(3), r.delta ? fmtD(r.delta) : '—', r.rho ? r.rho.toFixed(2) : '—', fmtD(r.delta_nuevo ?? r.tr)] };
const COL_BARRERA = { cab: ['it', 'Ĵ', 'χ', 'μ', ''], val: r => [r.k, r.J.toFixed(3), sci(r.chi), sci(r.mu), QUE(r)] };
const TABLAS = {
    3: { a: 0, b: 1, ...COL_PASOS },
    4: { a: 0, b: 2, ...COL_PASOS },
    5: { a: 2, b: 4, ...COL_BARRERA },
    6: { a: 4, b: 5, cab: ['it', 'Ĵ', 'c₁', '∠ −∇Ĵ', '∠ paso'],
         val: r => [r.k, r.J.toFixed(3), r.c1.toFixed(3), `${Math.round(angulo(r))}°`, `${Math.round(r.angulo_lado)}°`] },
    7: { a: 5, b: PARO.k - 1, soloPasos: true, cab: ['it', 'Ĵ', 'χ', 'μ', 'c₁'],
         val: r => [r.k, r.J.toFixed(3), sci(r.chi), sci(r.mu), sci(r.c1)] },
};
function Registro({ fase, l }) {
    const tb = TABLAS[fase];
    if (!tb) return null;
    const t = posicion(fase, l), kAct = Math.min(N - 1, Math.ceil(t - 0.15));
    let filas = ITS.slice(tb.a, tb.b + 1);
    if (tb.soloPasos) filas = filas.filter(r => r.tipo === 'paso');
    const celda = { padding: '1px 14px 1px 0', textAlign: 'right' };
    return (
        <table style={{ marginTop: 6, borderCollapse: 'collapse', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)',
                        fontVariantNumeric: 'tabular-nums', color: 'var(--sl-muted)', lineHeight: 1.2 }}>
            <thead>
                <tr style={{ borderBottom: '1px solid var(--a3-filete)' }}>
                    {tb.cab.map((h, k) => <th key={k} style={{ ...celda, fontWeight: 400 }}>{h}</th>)}
                </tr>
            </thead>
            <tbody>
                {filas.map(r => {
                    const ya = r.k - 1 <= kAct, on = r.k - 1 === kAct || (tb.soloPasos && r.k - 1 <= kAct && r.k - 1 > kAct - 2);
                    return (
                        <tr key={r.k} style={{ opacity: ya ? 1 : 0.28, color: on ? 'var(--sl-text)' : undefined, fontWeight: on ? 600 : 400 }}>
                            {tb.val(r).map((v, k) => (
                                <td key={k} style={{ ...celda, textAlign: k === 4 && tb === TABLAS[5] ? 'left' : 'right',
                                                     color: tb === TABLAS[7] && k === 2 && r.chi < 1e-4 ? VALIDO
                                                         : tb === TABLAS[5] && k === 4 && r.tipo === 'barrera' ? RIEGO : undefined }}>{v}</td>
                            ))}
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

// Reglas que deciden cada paso (SciPy 1.17.1), con las fases en que actúan.
const REGLAS = [
    { f: [3, 4], t: <>Longitud: <InlineMath math="p=\arg\min m(p)" /> con <InlineMath math="\|p\|_s\le\Delta" /></> },
    { f: [4], t: <><InlineMath math="\rho\ge0.9" />: Δ ← máx(7‖p‖, Δ); <InlineMath math="\rho\ge0.3" />: máx(2‖p‖, Δ); <InlineMath math="\rho<10^{-8}" />: rechazo, Δ ← 0.1–0.5 Δ</> },
    { f: [5, 7], t: <>Subproblema resuelto: μ ← μ/5, Δ ← máx(Δ₀, 5Δ)</> },
    { f: [6, 7], t: <>Sin salir: fuera de <InlineMath math="\mathcal U_{ad}" /> la barrera es +∞ (rechazo); cada holgura conserva ≥ 0.5 %</> },
];
function Reglas({ fase }) {
    const activas = REGLAS.filter(r => r.f.includes(fase));
    if (!activas.length) return null;
    return (
        <div style={{ marginTop: 10, borderTop: '1px solid var(--a3-filete)', paddingTop: 4 }}>
            <p style={{ margin: '0 0 2px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)' }}>
                {activas.length > 1 ? 'Reglas de SciPy en esta fase' : 'Regla de SciPy en esta fase'}
            </p>
            {activas.map((r, i) => (
                <p key={i} style={{ margin: '1px 0', padding: '1px 0 1px 8px', borderLeft: '3px solid var(--sl-accent)',
                                    fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', lineHeight: 1.3, color: 'var(--sl-text)' }}>{r.t}</p>
            ))}
        </div>
    );
}

const eqKKT = String.raw`\begin{aligned}&\nabla\hat J(\hat u)=\textstyle\sum_i\lambda_i\nabla c_i(\hat u)\\ &\lambda_i\ge0,\quad c_i(\hat u)\ge0,\quad \lambda_i\,c_i(\hat u)=0\end{aligned}`;

export default function A3R12({ theme = 'dark', entrada = 1 }) {
    const { fase, l, ir } = useFases(FASES.map(x => x.dur), entrada < 0);
    const [fig, lf] = figura(fase, l);
    const avance = k => (fig > k ? 1 : fig < k ? 0 : lf / DURF[k]);
    const saltar = k => ir(k, reducida());
    const pub = usePublica();
    return (
        <SlideLayout title="Algoritmo: región de confianza con barrera" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 2px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-accent)', fontWeight: 600 }}>
                {fase + 1} · {FASES[fase].n}
            </p>
            {/* la ecuación de la fase, arriba y a todo el ancho */}
            <div style={{ margin: '0 0 4px', '--a3-fs-ec-compacta': pub ? '25px' : '22px', minHeight: pub ? 74 : 66 }}>
                <Eq math={EQS[fase]} id={fase === FASES.length - 1 ? 'criticidad' : undefined} compacta />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: 28, alignItems: 'start' }}>
                <div>
                    <div onClick={() => saltar(fase + 1 < FASES.length ? fase + 1 : 0)} title="clic: siguiente fase" style={{ cursor: 'pointer', maxWidth: pub ? undefined : 540 }}>
                        <Figura fase={fig} P={avance} l={lf} />
                    </div>
                    {!pub && <Registro fase={fig} l={lf} />}
                </div>
                <div>
                    <Algoritmo fase={fase} pub={pub} />
                    <Explicacion f={FASES[fase]} pub={pub} />
                    {!pub && <Reglas fase={fig} />}
                    {fig === 7 && posicion(fig, lf) >= PARO.k - 1 && (
                        <p style={{ ...nota, color: VALIDO }}>χ &lt; 10⁻⁴ en la iteración {PARO.k}: aquí se pararía</p>
                    )}
                    {fig >= FIN && (
                        <div className="a3-ec--compacta" style={{ marginTop: 6, '--a3-fs-ec-compacta': '19px' }}>
                            <BlockMath math={eqKKT} />
                            <p style={{ ...nota, margin: '-4px 0 0' }}>
                                Condiciones KKT con <InlineMath math="c(u)\ge0" /> <Cita k="Nocedal2006" p="cap. 12" />
                                <span className="a3-completa">; aquí <InlineMath math="c_1=1.25-u_1-u_2" /> es la única activa:{' '}
                                <InlineMath math="\chi(\hat u)=0\iff" /> KKT</span>.
                            </p>
                        </div>
                    )}
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${FASES.length}, minmax(0, 1fr))`, gap: 10, marginTop: 'auto' }}>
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
            <Notas titulo="Del punto inicial al óptimo: cómo leer la lámina">
                <p>
                    <b>Para estudiarlo pieza por pieza</b> (30-nov): las láminas «Estudio · trust-constr» al final de la versión de estudio desarrollan
                    (1) el problema que resuelve de verdad (430 desigualdades, holguras, barrera, KKT perturbadas), (2) un paso con μ fijo (multiplicadores,
                    modelo, CG proyectado, cociente, radio, BFGS), (3) el bucle de μ, la parada por χ y qué cuenta como iteración, (4) lo que hizo R1
                    en sus 176 iteraciones y (5) el pseudocódigo completo con las constantes de SciPy 1.17.1, todo verificado contra el código.
                </p>
                <h4>Guía para aprender el método (de lo simple a trust-constr)</h4>
                <ol>
                    <li><b>Sin restricciones, con búsqueda en línea.</b> Descenso por gradiente y Newton en 2D: dirección, longitud del paso,
                        condición de Armijo <Cita k="Nocedal2006" p="caps. 2–3" />. Ejercicio: minimizar <InlineMath math="\tfrac12(\xi^2+6\eta^2)" /> (el{' '}
                        <InlineMath math="\hat J" /> de esta figura) con gradiente y con Newton y contar iteraciones.</li>
                    <li><b>Región de confianza.</b> En vez de elegir la longitud sobre una dirección fija, se elige el radio Δ y el paso minimiza el
                        modelo dentro de él; ρ decide aceptar y cambiar Δ <Cita k="Nocedal2006" p="cap. 4" /> <Cita k="conn2000trust" />. Ejercicio: con
                        el mismo cuadrático, ver que con Δ grande el primer paso ya es el de Newton.</li>
                    <li><b>Cuasi-Newton (BFGS).</b> Cómo se aprende <InlineMath math="B_k" /> de las diferencias de gradientes, sin Hessiana{' '}
                        <Cita k="Nocedal2006" p="cap. 6" />. Aquí el gradiente sale del adjunto, así que BFGS es lo único que da curvatura.</li>
                    <li><b>Condiciones KKT.</b> Lagrangiano, multiplicadores, restricciones activas y complementariedad{' '}
                        <InlineMath math="\lambda_ic_i=0" /> <Cita k="Nocedal2006" p="cap. 12" />. Ejercicio: el óptimo del esquema está en{' '}
                        <InlineMath math="u_1+u_2=1.25" />; comprobar que <InlineMath math="-\nabla\hat J(\hat u)=\lambda(1,1)" /> con λ ≈ 1.12.</li>
                    <li><b>Gradiente proyectado y χ.</b> Por qué con solo cotas proyectar es recortar y con el tanque es un problema cuadrático
                        (lámina anterior); χ como medida de KKT <Cita k="Nocedal2006" p="§ 16.7" />.</li>
                    <li><b>Barrera logarítmica y punto interior.</b> El subproblema <InlineMath math="\hat J-\mu\sum\log s_i" />, el camino central,{' '}
                        <InlineMath math="\lambda_is_i=\mu" />, la regla μ ← μ/5 y la fracción a la frontera <Cita k="Nocedal2006" p="cap. 19" />.
                        Ejercicio: en el esquema, verificar que <InlineMath math="\mu/c_1" /> en el camino central tiende a λ (
                        {CC.slice(0, 4).map(c => c.mu_c1.toFixed(2)).join(', ')}, … → {OPT.lambda_lin[0].toFixed(2)}).</li>
                    <li><b>trust-constr en sí.</b> Región de confianza para el problema con barrera y restricciones de igualdad (Byrd–Omojokun: paso normal
                        y paso tangencial) dentro de un esquema de punto interior <Cita k="byrd1999interior" />; es lo que hace SciPy en{' '}
                        <code>tr_interior_point.py</code> y <code>equality_constrained_sqp.py</code>.</li>
                    <li><b>Práctica con el código.</b> <code>codigo/scripts/exportar_trust_constr_2d.py</code> corre trust-constr en este esquema: cambiar
                        el punto inicial, <InlineMath math="\mu_0" /> o <InlineMath math="\Delta_0" /> y mirar los iterados; luego leer el registro de una corrida
                        del acuífero (χ, μ, Δ, ρ por iteración) con esta lámina al lado.</li>
                </ol>
                <h4>Las nueve preguntas, en orden</h4>
                <ol>
                    <li><b>Punto inicial.</b> <InlineMath math="u_0" />: el bombeo estándar en los 72 pasos y <InlineMath math="z_p^0=-600" /> m, llevado al
                        interior de <InlineMath math="\mathcal U_{ad}" /> (todas las holguras positivas). El método exige partir de un punto admisible porque
                        la barrera no está definida fuera.</li>
                    <li><b>Gradiente.</b> <InlineMath math="\nabla\hat J(u_k)\in\mathbb R^{73}" />, de una simulación directa y una adjunta: la aproximación
                        lineal de <InlineMath math="\hat J" /> en <InlineMath math="u_k" />. Con él y con los gradientes anteriores se construye la curvatura{' '}
                        <InlineMath math="B_k" /> (BFGS). El gradiente no se usa como dirección del paso, sino como dato del modelo cuadrático.</li>
                    <li><b>Dirección de búsqueda.</b> El paso <InlineMath math="p_k" /> minimiza el modelo <InlineMath math="m_k(p)=\hat J_k+\nabla\hat J_k^{\!\top}p+\tfrac12p^{\!\top}B_kp" />{' '}
                        de la función con barrera, con las restricciones linealizadas (Byrd–Omojokun: un paso normal que reduce la violación y uno tangencial que
                        baja el modelo, por gradiente conjugado proyectado; con <code>keep_feasible</code>, como aquí, el punto ya cumple las restricciones
                        linealizadas, el paso normal es cero y todo el paso es el tangencial). Su dirección es la del mínimo del modelo, no la de −∇Ĵ.</li>
                    <li><b>Longitud.</b> La fija la región de confianza <InlineMath math="\|p\|_s\le\Delta_k" />: si el mínimo del modelo cae dentro, ese
                        es el paso; si no, el paso llega al borde de la región. La norma escala cada holgura por su valor (cambio relativo), así que
                        junto a un borde la región se achata; además ninguna holgura puede perder más del 99.5 % en un paso (fracción a la frontera).</li>
                    <li><b>Restricciones.</b> Cada <InlineMath math="c_i(u)\ge0" /> se escribe <InlineMath math="c_i(u)=s_i" /> con holgura{' '}
                        <InlineMath math="s_i>0" />; con <code>keep_feasible</code> la holgura del punto de prueba es exactamente <InlineMath math="c_i(u)" />, y si
                        alguna es ≤ 0 la función con barrera vale +∞: el punto se rechaza. Ningún iterado sale de <InlineMath math="\mathcal U_{ad}" />.</li>
                    <li><b>Barrera.</b> <InlineMath math="-\mu\sum_i\log s_i" /> sustituye las desigualdades por una pared suave; para cada μ el problema
                        tiene un mínimo interior (◇, camino central) a distancia ≈ <InlineMath math="\mu/\lambda_i" /> de los bordes activos. Al
                        resolver aproximadamente el subproblema, <InlineMath math="\mu\leftarrow\mu/5" /> y la tolerancia baja con él.</li>
                    <li><b>Aceptar o rechazar.</b> <InlineMath math="\rho_k" /> = reducción real / reducción predicha de la función de mérito (barrera más
                        penalización de la violación; con <code>keep_feasible</code> la violación es 0, el mérito es la función con barrera y la penalización
                        se queda en 1). <InlineMath math="\rho_k\ge0.9" />: se acepta y Δ ← máx(7‖p‖, Δ); <InlineMath math="0.3\le\rho_k<0.9" />:
                        se acepta y Δ ← máx(2‖p‖, Δ); <InlineMath math="10^{-8}\le\rho_k<0.3" />: se acepta con Δ igual; <InlineMath math="\rho_k<10^{-8}" />: se
                        rechaza y Δ se multiplica por un factor entre 0.1 y 0.5.</li>
                    <li><b>Actualizar el control.</b> <InlineMath math="u_{k+1}=u_k+p_k" /> si se acepta; si no, <InlineMath math="u_{k+1}=u_k" /> y se repite con
                        Δ menor. En ambos casos la BFGS se actualiza con el par <InlineMath math="(u^+-u_{\rm últ},\ \nabla\hat J(u^+)-\nabla\hat J(u_{\rm últ}))" />, con{' '}
                        <InlineMath math="u_{\rm últ}" /> el último punto evaluado (también en los pasos rechazados: por eso la reanudación exacta lo guarda);
                        la excepción es un punto de prueba fuera de <InlineMath math="\mathcal U_{ad}" />, que se rechaza sin simular.</li>
                    <li><b>Convergencia.</b> <InlineMath math="\chi(u_k)=\|u_k-P_{\mathcal U_{ad}}(u_k-\nabla\hat J(u_k))\|_\infty" />, calculado con una
                        proyección certificada (sin simulaciones): es 0 si y solo si <InlineMath math="u_k" /> cumple KKT. Se para con{' '}
                        <InlineMath math="\chi<10^{-4}" /> y el iterado admisible. La serie actual se detiene solo por este criterio.</li>
                </ol>
                <h4>Qué es la figura</h4>
                <p>Un problema de dos variables con la misma estructura que el nuestro: <InlineMath math="\hat J" /> cuadrático (curvas
                    de nivel elípticas), cotas de caja (como <InlineMath math="0\le Q_n\le\overline Q_n" />) y dos restricciones lineales
                    acopladas (como el tanque, cuyas 144 filas mezclan todos los caudales anteriores). Los puntos son los iterados que
                    devolvió <code>trust-constr</code> de SciPy {TC2D.scipy} con las mismas opciones que la serie 33 (barrera inicial 0.1,
                    radio 1, iterados admisibles, BFGS); χ se calculó con el mismo proyector certificado de las corridas. No es la corrida
                    del acuífero: allí hay 73 variables y 360 desigualdades (430 tal como las recibe trust-constr; lámina anterior), y no se pueden dibujar.</p>
                <h4>Fase por fase, con los números del esquema</h4>
                <ol>{FASES.map(f => <li key={f.n}><b>{f.n}.</b> {f.d}</li>)}</ol>
                <h4>El algoritmo, paso a paso</h4>
                <ol>
                    <li><b>Holguras y barrera.</b> Cada desigualdad <InlineMath math="c_i(u)\ge0" /> se escribe <InlineMath math="c_i(u)=s_i" />,{' '}
                        <InlineMath math="s_i>0" />, y se minimiza <InlineMath math="\hat J(u)-\mu\sum_i\log s_i" />. La holgura{' '}
                        <InlineMath math="s_i" /> es el margen hasta el borde <InlineMath math="i" />; el logaritmo crece sin cota cuando{' '}
                        <InlineMath math="s_i\to0" />: empuja hacia adentro <Cita k="byrd1999interior" />.</li>
                    <li><b>Subproblema con igualdades.</b> Para μ fijo se resuelve con región de confianza SQP (Byrd–Omojokun): un paso
                        normal que reduce la violación y uno tangencial que baja el modelo cuadrático{' '}
                        <InlineMath math="m(p)=\nabla\hat J^\top p+\tfrac12p^\top Bp" /> por gradiente conjugado proyectado, con{' '}
                        <InlineMath math="\|p\|\le\Delta" /> y <InlineMath math="B" /> la Hessiana BFGS armada con diferencias de gradientes. La parte de
                        las holguras no es BFGS: es exacta, <InlineMath math="\mu/s_i^2" /> (o <InlineMath math="\lambda_i/s_i" />, que vale lo mismo en
                        el camino central).</li>
                    <li><b>Qué tan largo es el paso.</b> Lo fija el subproblema <InlineMath math="\min_p m(p)" /> con{' '}
                        <InlineMath math="\|p\|\le\Delta" />: si el mínimo del modelo cae dentro de la región, ese es el paso; si no, el paso
                        llega al borde de la región. La región no es un círculo en <InlineMath math="u" />: se mide en{' '}
                        <InlineMath math="(d_u,\,S^{-1}d_s)" />, con <InlineMath math="d_s=\nabla c\,d_u" />, es decir,{' '}
                        <InlineMath math="\|d_u\|^2+\sum_i(\nabla c_i\cdot d_u/s_i)^2\le\Delta^2" />: cuenta el cambio <i>relativo</i> de cada
                        holgura. En <InlineMath math="u_0" /> las holguras de <InlineMath math="u\ge0" /> valen {pp.holguras_x0[0]} y{' '}
                        {pp.holguras_x0[1]}: la región es la elipse de la fase 4 (semiejes {REG[0].semiejes[0].toFixed(3)} y{' '}
                        {REG[0].semiejes[1].toFixed(3)}), el primer paso mide {pp.norma.toFixed(3)} en <InlineMath math="u" /> y su norma escalada es{' '}
                        {pp.norma_escalada.toFixed(2)} = Δ₀: llega al borde. Además, ninguna holgura puede perder más del{' '}
                        {(100 * RG.tau).toFixed(1)} % en un paso (<InlineMath math={`s_i+d_{s,i}\\ge${(1 - RG.tau).toFixed(3)}\\,s_i`} />, fracción a la
                        frontera, <InlineMath math={`\\tau=${RG.tau}`} />); en la figura nunca actuó: la holgura que más bajó conservó el{' '}
                        {Math.round(100 * TC2D.frac_min)} %.</li>
                    <li><b>Aceptar o rechazar, y cambiar Δ.</b> <InlineMath math="\rho" /> = reducción real / reducción predicha de la función
                        de mérito (la función con barrera más una penalización de la violación). En SciPy {TC2D.scipy}:{' '}
                        <InlineMath math={`\\rho\\ge${RG.rho_grande}\\Rightarrow\\Delta\\leftarrow\\max(${RG.crece_grande}\\|d\\|,\\Delta)`} />;{' '}
                        <InlineMath math={`${RG.rho_medio}\\le\\rho<${RG.rho_grande}\\Rightarrow\\Delta\\leftarrow\\max(${RG.crece_medio}\\|d\\|,\\Delta)`} />;{' '}
                        <InlineMath math="\rho<10^{-8}" /> ⇒ paso rechazado y Δ multiplicado por un factor entre 0.1 y 0.5; en otro caso, Δ
                        igual. En la figura: <InlineMath math={`\\rho=${ITS[1].rho.toFixed(2)}`} /> (Δ: 1 → {fmtD(ITS[1].delta_nuevo)}),{' '}
                        <InlineMath math={`${ITS[2].rho.toFixed(2)}`} /> (→ {fmtD(ITS[2].delta_nuevo)}) y después entre{' '}
                        {Math.min(...ITS.filter(r => r.k > 3 && r.rho).map(r => r.rho)).toFixed(2)} y{' '}
                        {Math.max(...ITS.filter(r => r.k > 3 && r.rho).map(r => r.rho)).toFixed(2)}: <InlineMath math="\rho>1" /> significa que la
                        función bajó más de lo que predijo el modelo. Ningún paso fue rechazado. Cada vez que baja μ,{' '}
                        <InlineMath math={`\\Delta\\leftarrow\\max(\\Delta_0,${RG.delta_barrera}\\Delta)`} /> <Cita k="Nocedal2006" p="caps. 4 y 19" />.</li>
                    <li><b>Iterados admisibles.</b> Con <code>keep_feasible</code> la holgura de cada restricción se fija en{' '}
                        <InlineMath math="s_i=c_i(u)" />; si un punto de prueba viola alguna, <InlineMath math="\log s_i" /> no existe, la
                        función con barrera vale <InlineMath math="+\infty" />, <InlineMath math="\rho=-\infty" /> y el paso se rechaza. Así ningún
                        iterado sale de <InlineMath math="\mathcal U_{ad}" />.</li>
                    <li><b>Bajar la barrera.</b> Resuelto el subproblema (aproximadamente), <InlineMath math="\mu\leftarrow\mu/5" />. Los ◇
                        de la figura son el mínimo exacto de cada subproblema, <InlineMath math="\min_u\hat J(u)-\mu\sum_i\log c_i(u)" />, calculado
                        aparte para los mismos μ: forman el <i>camino central</i>, que termina en <InlineMath math="\hat u" /> cuando{' '}
                        <InlineMath math="\mu\to0" />. Los iterados van algo detrás de él al principio (cada subproblema se resuelve con una
                        tolerancia que también baja con μ) y lo alcanzan desde μ ≈ 10⁻⁴. En la figura: 11 pasos y 9 reducciones de μ
                        (0.1 → 2.6·10⁻⁷).</li>
                    <li><b>Parar.</b> Cuando <InlineMath math="\chi<10^{-4}" /> con el iterado admisible: aquí en la iteración {PARO.k} (χ = {sci(PARO.chi)}).</li>
                </ol>
                <h4>Por qué el paso se vuelve tangente al borde</h4>
                <p>En el camino central el gradiente de la función con barrera se anula:{' '}
                    <InlineMath math="\nabla\hat J(u)=\mu\sum_i\nabla c_i(u)/c_i(u)" />. Cerca de un lado, el término de ese lado domina y es
                    normal a él, así que la parte de <InlineMath math="\nabla\hat J" /> a lo largo del lado tiene que ser pequeña, y se anula
                    cuando <InlineMath math="\mu\to0" />. Fuera del camino central, la barrera añade al modelo una curvatura{' '}
                    <InlineMath math="\approx\mu\|\nabla c_1\|^2/c_1^2" /> en la dirección normal: el modelo se vuelve muy empinado hacia el
                    borde y casi plano a lo largo de él, y su mínimo queda casi sobre una paralela al lado. En la figura, en{' '}
                    <InlineMath math="u_5" />, <InlineMath math="-\nabla\hat J" /> forma {Math.round(angulo(I5))}° con el lado y el paso 5 → 6,{' '}
                    {Math.round(I6.angulo_lado)}°; los pasos siguientes forman entre{' '}
                    {Math.round(Math.min(...ITS.filter(r => r.k > 7 && r.angulo_lado !== undefined).map(r => r.angulo_lado)))}° y{' '}
                    {Math.round(Math.max(...ITS.filter(r => r.k > 7 && r.angulo_lado !== undefined).map(r => r.angulo_lado)))}°. Lo que se vuelve
                    tangente es el <i>paso</i>; el gradiente sigue apuntando hacia afuera, y en el óptimo es normal al lado activo.</p>
                <h4>Condiciones KKT</h4>
                <p>Con restricciones <InlineMath math="c_i(u)\ge0" />, un mínimo local <InlineMath math="\hat u" /> cumple (las
                    restricciones son lineales, así que no hace falta otra hipótesis de calificación):</p>
                <BlockMath math={eqKKT} />
                <p>Cada <InlineMath math="\lambda_i" /> es un multiplicador de Lagrange: cuánto bajaría <InlineMath math="\hat J" /> por unidad
                    de holgura añadida a la restricción <InlineMath math="i" />. El punto interior lo estima con{' '}
                    <InlineMath math="\lambda_i\approx\mu/s_i" />: en el camino central de la figura, <InlineMath math="\mu/c_1" /> ={' '}
                    {CC.slice(0, 5).map(c => c.mu_c1.toFixed(3)).join(', ')}, … → {OPT.lambda_lin[0].toFixed(4)}. La complementariedad <InlineMath math="\lambda_ic_i=0" /> dice que
                    solo las restricciones activas (<InlineMath math="c_i=0" />) tienen multiplicador. En la figura la activa es{' '}
                    <InlineMath math="u_1+u_2\le1.25" />, con <InlineMath math="a=(1,1)" />: <InlineMath math={`-\\nabla\\hat J(\\hat u)=(${(-OPT.g[0]).toFixed(3)},\\,${(-OPT.g[1]).toFixed(3)})=\\lambda a`} />{' '}
                    con <InlineMath math={`\\lambda=${OPT.lambda_lin[0].toFixed(4)}`} /> (el multiplicador que devuelve scipy). Geométricamente,
                    la curva de nivel es tangente al lado activo.</p>
                <h4>¿Por qué no se resuelve KKT directamente?</h4>
                <p>KKT sí describe el óptimo; lo difícil es resolverlo tal cual. Es un sistema no suave por la complementariedad: hay que
                    adivinar qué desigualdades están activas, y en el acuífero son 360 (cotas, tanque y ciclo de la bomba). Cada
                    evaluación de <InlineMath math="\nabla\hat J" /> cuesta una simulación directa y una adjunta, y no hay Hessiana exacta. El
                    punto interior resuelve un KKT perturbado, <InlineMath math="\lambda_is_i=\mu" /> en lugar de{' '}
                    <InlineMath math="\lambda_is_i=0" />, que es suave, y lleva <InlineMath math="\mu\to0" />: no adivina el conjunto activo,
                    lo descubre.</p>
                <h4>Por qué medir con χ y no con el criterio de scipy</h4>
                <p>El <code>gtol</code> de trust-constr estima los multiplicadores por mínimos cuadrados sin exigir <InlineMath math="\lambda\ge0" />.
                    Con más filas de restricción que variables (430 tal como se le pasan, frente a 73) ese residuo puede anularse lejos del óptimo. Ocurrió en una
                    corrida anterior (malla con conos, antes de refinar el eje del pozo): MRMT por bloques se detuvo en{' '}
                    <InlineMath math="z_p=-469" /> m, y sobre un segmento admisible hacia <InlineMath math="z_p=-419" /> m
                    su <InlineMath math="\hat J" /> todavía bajaba de 0.4735 a 0.4616. La medida χ no usa multiplicadores:{' '}
                    <InlineMath math="\chi(\hat u)=0" /> si y solo si <InlineMath math="\hat u" /> cumple KKT (conjunto poliédrico), y se
                    calcula con un problema cuadrático pequeño, sin simulaciones (lámina anterior) <Cita k="conn2000trust" />.</p>
                <h4>Criterio de paro en las corridas</h4>
                <p>En la serie 34 la única parada es <InlineMath math="\chi<10^{-4}" /> con el iterado admisible: si una corrida llega al tope de
                    iteraciones de SciPy, se continúa con una reanudación exacta (R1 necesitó 176 iteraciones). En la serie 33 se usó además una parada
                    pragmática (al menos 50 iteraciones con <InlineMath math="\chi\le3\cdot10^{-3}" />), que ya no se usa; en una validación sin nitrato
                    (óptimo exacto conocido), <InlineMath math="\chi\approx2.8\cdot10^{-3}" /> correspondía a <InlineMath math="\hat J" /> a 0.8 % del exacto.</p>
            </Notas>
        </SlideLayout>
    );
}

A3R12.ecuaciones = ['criticidad'];

const eje = { fontFamily: 'var(--a3-sans)', fontSize: 15, fill: 'var(--sl-muted)' };
const halo = { paintOrder: 'stroke', stroke: 'var(--sl-bg)', strokeWidth: 5, strokeLinejoin: 'round' };
const nota = { margin: '6px 0 0', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)', lineHeight: 1.4 };
