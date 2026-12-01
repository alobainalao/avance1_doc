import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { BLOQUE } from './optimoBloque.js';
import { VALIDACION } from './validacionBloque.js';

// MRMT por bloques: consistencia y casos de referencia (versión simplificada). Revisión del 30-nov-2026 (pedido del usuario: «no
// puedes meter los modelos descartados, es solo MRMT»): sale la serie 33 (ADR, semi y bloque con la carga en P1; respaldo en el
// scratchpad A3R17_antes_30nov.jsx y en git). Tres pruebas del modelo de la presentación (serie 34, carga en P2):
// (1) el mismo mínimo desde z_p⁰ = −600 m (R1) y desde −200 m (R3); (2) la congruencia entre la trayectoria original y la porción
// reanudada desde su iteración 25 (R2, estado completo de trust-constr restaurado); (3) casos de referencia con solución conocida
// sin resolver EDP —sin demanda, sin contaminación, sin costos de extracción ni de mantenimiento— (config/…_prom_h2_<caso>.json,
// validacionBloque.js de codigo/scripts/exportar_simplificada.py validacion). Lo que no ha terminado se rotula «en curso».
// 30-nov, 15:35: el usuario mandó parar sin demanda (it. 48) y sin contaminación (it. 47) tras objetar que sin demanda no se
// extrae contaminante y el pozo debería quedar en −200 m; J_m (tesis, eq:Jm) es ∫∫ g_ε C² sin Q, así que no se anula con Q = 0.
// DETENIDOS rotula esas dos con su último estado (reanudable exacto con --restaurar) y se dice si ese estado ya cumple el criterio.
// 30-nov, 23:25: reanudadas exactamente (--etiqueta=sigue) a pedido del usuario: DETENIDOS vacío, vuelven a «en curso».
// Decisión del usuario (30-nov): se mantiene J_m tal como está (concentración en el pozo, sin Q).
// 1-dic, 3:39: sin demanda terminó (25 iteraciones de la continuación, acumulada 72, χ < 1e-4); sin contaminación sigue.
// 1-dic, 6:49: sin contaminación terminó (46 iteraciones de la continuación, acumulada 92, χ < 1e-4): coincide; los tres casos cerrados.
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', VALIDO = 'var(--a3-valido)';
const CONS = BLOQUE.consistencia || {};
const R1 = BLOQUE.historia, R2 = CONS.reanudacion ? CONS.reanudacion.historia : [], R3 = CONS.zp200 ? CONS.zp200.historia : [];
const ult = h => h[h.length - 1];
const fz = (z, d = 1) => z.toFixed(d).replace('-', '−');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fmtE = v => { const e = Math.floor(Math.log10(Math.abs(v))); return `${(v / 10 ** e).toFixed(1)}·10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(c => SUP[c]).join('')}`; };
const difMax = CONS.reanudacion && CONS.reanudacion.dif ? Math.max(...CONS.reanudacion.dif.map(r => r[1])) : null;

// z_p frente a la iteración, con varias corridas
function Trayectorias({ series, z0 = -680, z1 = -340 }) {
    const W = 600, H = 194, L = 64, R = 14, T = 10, B = 38;
    const xmax = Math.max(...series.map(s => ult(s.h)[0]));
    const sx = i => L + (W - L - R) * (i - 1) / (xmax - 1);
    const sy = z => T + (H - T - B) * (z1 - z) / (z1 - z0);
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 15, fill: 'var(--sl-muted)' };
    const marcasZ = []; for (let z = Math.ceil(z0 / 100) * 100; z <= z1; z += 100) marcasZ.push(z);
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            {marcasZ.map(z => (
                <g key={z}>
                    <line x1={L} x2={W - R} y1={sy(z)} y2={sy(z)} stroke="var(--a3-filete)" strokeWidth="0.7" />
                    <text x={L - 8} y={sy(z) + 5} textAnchor="end" style={eje}>{fz(z, 0)}</text>
                </g>
            ))}
            {[1, 25, 50, 100, 150].filter(i => i <= xmax).map(i => (
                <text key={i} x={sx(i)} y={H - B + 20} textAnchor="middle" style={eje}>{i}</text>
            ))}
            <text x={W - R} y={H - 2} textAnchor="end" style={eje}>iteración</text>
            <text x={L + 6} y={T + 14} style={eje}>z_p [m]</text>
            <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--sl-text)" />
            <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--sl-text)" />
            {series.map(s => (
                <polyline key={s.n} points={s.h.map(r => `${sx(r[0]).toFixed(1)},${sy(Math.max(z0, Math.min(z1, r[3]))).toFixed(1)}`).join(' ')}
                          fill="none" stroke={s.c} strokeWidth={s.w || 2.4} strokeDasharray={s.t} />
            ))}
            {series.map((s, k) => (
                <g key={`l${s.n}`} transform={`translate(${W - R - 250}, ${T + 22 + 22 * k})`}>
                    <line x1="0" x2="34" y1="-5" y2="-5" stroke={s.c} strokeWidth="2.6" strokeDasharray={s.t} />
                    <text x="42" y="0" style={{ ...eje, fill: 'var(--sl-text)' }}>{s.n}</text>
                </g>
            ))}
        </svg>
    );
}

const Titulo = ({ n, children, sub }) => (
    <p style={{ margin: '0 0 2px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)', fontWeight: 600 }}>
        <span style={{ color: AGUA, marginRight: 8 }}>{n}</span>{children}
        {sub && <span style={{ fontWeight: 400, color: 'var(--sl-muted)', fontSize: '0.85em' }}> · {sub}</span>}
    </p>
);
const nota = { margin: '0', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)', lineHeight: 1.3 };

// Casos de referencia: qué cambia, qué se espera (sin EDP) y qué da el optimizador
const DETENIDOS = new Set([]);
const CASOS = [
    { k: 'sin_demanda', t: 'Sin demanda', cambia: <InlineMath math="d_n=0" />,
      espera: <>no bombear: <InlineMath math="Q_n=0" />; tanque quieto en <InlineMath math="S_0" /> = 500 m³. <InlineMath math="z_p" /> no va a −200 m:{' '}
          <InlineMath math="J_m" /> mide <InlineMath math="C" /> en el pozo aunque <InlineMath math="Q=0" /></>,
      obtiene: c => <>máx <InlineMath math="Q_n" /> = {fmtE(Math.max(...c.Q, 1e-30))} m²/s; <InlineMath math="S" /> de {Math.min(...c.S).toFixed(0)} a{' '}
          {Math.max(...c.S).toFixed(0)} m³; <InlineMath math="z_p" /> = {fz(c.zp)} m</>,
      ok: c => Math.max(...c.Q) < 1e-3 },
    { k: 'sin_nitrato', t: 'Sin contaminación', cambia: <>fuente apagada, <InlineMath math="C_0=0" /></>,
      espera: c => <><InlineMath math="z_p" /> en la cota superior (−200 m) y los <InlineMath math="Q_n" /> de un problema cuadrático;{' '}
          <InlineMath math="\hat J" /> = {c && c.esperado ? c.esperado.J.toFixed(5) : '—'}</>,
      obtiene: c => <><InlineMath math="z_p" /> = {fz(c.zp)} m; <InlineMath math="\hat J" /> = {c.J.toFixed(5)}
          {c.dif_Q !== undefined && <>; máx <InlineMath math="|Q_n-Q_n^{\rm esp}|" /> = {fmtE(Math.max(c.dif_Q, 1e-30))}</>}</>,
      ok: c => c.esperado && Math.abs(c.zp - c.esperado.zp) < 0.5 && Math.abs(c.J - c.esperado.J) / c.esperado.J < 1e-3 },
    { k: 'sin_costos', t: 'Sin costos de extracción ni mantenimiento', cambia: <><InlineMath math="\hat J=J_m" /> (sin <InlineMath math="J_{\rm inst}" />, <InlineMath math="J_{\rm op}" />)</>,
      espera: <>el pozo baja hasta salir de la pluma: <InlineMath math="z_p" /> muy hondo y <InlineMath math="\hat J\approx0" /> (en R1,{' '}
          <InlineMath math="J_m" /> = 0.107)</>,
      obtiene: c => <><InlineMath math="z_p" /> = {fz(c.zp)} m; <InlineMath math="\hat J" /> = {fmtE(Math.max(c.J, 1e-30))}</>,
      ok: c => c.J < 1e-3 },
];

function Casos() {
    const th = { textAlign: 'left', padding: '3px 10px', fontWeight: 600, fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)' };
    const td = { padding: '4px 10px', verticalAlign: 'top', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', lineHeight: 1.3 };
    return (
        <table style={{ width: '100%', borderCollapse: 'collapse', borderTop: '1.5px solid var(--sl-text)', borderBottom: '1.5px solid var(--sl-text)' }}>
            <thead><tr style={{ borderBottom: '1px solid var(--a3-filete)' }}>
                <th style={th}>caso</th><th style={th}>qué cambia</th><th style={th}>se espera (sin resolver EDP)</th><th style={th}>se obtiene</th><th style={th}></th>
            </tr></thead>
            <tbody>
                {CASOS.map(cs => {
                    const c = VALIDACION[cs.k] || { estado: 'sin datos' };
                    const hay = c.estado === 'final' || c.estado === 'en curso';
                    const fin = c.estado === 'final';
                    const parado = !fin && hay && DETENIDOS.has(cs.k);
                    const ok = fin || parado ? cs.ok(c) : null;
                    const col = ok === true ? VALIDO : ok === false && fin ? PLUMA : 'var(--sl-muted)';
                    return (
                        <tr key={cs.k} style={{ borderTop: '1px solid var(--a3-filete)' }}>
                            <td style={{ ...td, color: 'var(--sl-text)', fontWeight: 600 }}>{cs.t}</td>
                            <td style={{ ...td, color: 'var(--sl-muted)' }}>{cs.cambia}</td>
                            <td style={{ ...td, color: 'var(--sl-muted)' }}>{typeof cs.espera === 'function' ? cs.espera(c) : cs.espera}</td>
                            <td style={{ ...td, color: 'var(--sl-text)' }}>{hay ? <>{cs.obtiene(c)}{fin ? <> ({c.nit} iteraciones, χ = {fmtE(c.chi)} &lt; 10⁻⁴)</>
                                : parado ? <> (detenida en la it. {c.nit}; χ = {fmtE(c.chi)} &gt; 10⁻⁴)</>
                                : <> (iteración {c.nit}, χ = {fmtE(c.chi)})</>}</> : 'pendiente'}</td>
                            <td style={{ ...td, whiteSpace: 'nowrap' }}>
                                <span style={{ color: col, border: `1.5px solid ${col}`, borderRadius: 4, padding: '0 8px', fontWeight: 600 }}>
                                    {parado ? (ok ? 'coincide (parcial)' : 'detenida')
                                        : ok === true ? 'coincide' : ok === false ? 'no coincide' : hay ? 'en curso' : 'pendiente'}
                                </span>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

export default function A3R17({ theme = 'dark' }) {
    const r1 = ult(R1), r3 = R3.length ? ult(R3) : null;
    return (
        <SlideLayout title="MRMT por bloques: mismo óptimo, misma trayectoria y casos de referencia" theme={theme} justify="flex-start">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 34px' }}>
                <div style={{ minWidth: 0 }}>
                    <Titulo n="1" sub="mismo mínimo">Arranque desde −600 m y desde −200 m</Titulo>
                    <Trayectorias series={[{ n: 'R1: desde −600 m', h: R1, c: AGUA }, { n: 'R3: desde −200 m', h: R3, c: VALIDO, t: '7 4' }]} z0={-680} z1={-180} />
                    <p style={nota}>
                        {r3 ? <>R1: <InlineMath math="z_p" /> = {fz(r1[3])} m, <InlineMath math="\hat J" /> = {r1[1].toFixed(6)} (iteración {r1[0]}); R3:{' '}
                            {fz(r3[3])} m, {r3[1].toFixed(6)} (iteración {r3[0]}). Diferencia: {Math.abs(r1[3] - r3[3]).toFixed(2)} m en{' '}
                            <InlineMath math="z_p" /> y {fmtE(Math.abs(r1[1] - r3[1]) / r1[1])} relativo en <InlineMath math="\hat J" />; las dos con χ &lt; 10⁻⁴.</> : 'pendiente'}
                    </p>
                </div>
                <div style={{ minWidth: 0 }}>
                    <Titulo n="2" sub="consistencia">La trayectoria original y una porción de ella</Titulo>
                    <Trayectorias series={[{ n: 'R1: corrida original', h: R1, c: AGUA, w: 5 }, { n: 'R2: reanudada en la 25', h: R2, c: PLUMA, t: '6 5' }]} z0={-680} z1={-180} />
                    <p style={nota}>
                        R2 reanuda desde la iteración 25 de R1 con el estado completo del optimizador (matriz BFGS, μ, radio, penalización):{' '}
                        {difMax !== null ? <>diferencia máxima en los controles = {difMax === 0 ? '0' : fmtE(difMax)} en los {CONS.reanudacion.dif.length} iterados
                            comunes (25 a {ult(CONS.reanudacion.dif)[0]}): la misma corrida, bit a bit.</> : 'pendiente.'}
                    </p>
                </div>
            </div>
            <div style={{ marginTop: 10 }}>
                <Titulo n="3" sub="solución conocida sin EDP">Casos de referencia con este modelo</Titulo>
                <Casos />
            </div>
            <Notas titulo="Qué prueba cada una y cómo se hizo">
                <p>
                    Todo es el modelo de la presentación: MRMT por bloques con elementos finitos, carga en P2, la configuración{' '}
                    <code>nitrato_vscale_malla_eje_g1_prom_h2</code> de la serie 34, trust-constr con parada solo por{' '}
                    <InlineMath math="\chi<10^{-4}" />. ADR y MRMT semi ya no forman parte de la presentación.
                </p>
                <p>
                    <b>1. Mismo mínimo.</b> R1 arranca con el pozo en −600 m y R3 en −200 m, con los mismos caudales iniciales: lo encierran por debajo y por
                    arriba. Llegan al mismo óptimo dentro de la tolerancia: la diferencia en <InlineMath math="z_p" /> ({r3 ? Math.abs(r1[3] - r3[3]).toFixed(2) : '—'} m)
                    es del orden de la malla del eje (1 m) y la de <InlineMath math="\hat J" /> es de 10⁻⁵ relativo, porque <InlineMath math="\hat J" /> es muy
                    plano en <InlineMath math="z_p" /> cerca del óptimo (<InlineMath math="\hat J''\approx3\cdot10^{-6}" />/m²: un metro cambia{' '}
                    <InlineMath math="\hat J" /> en ~10⁻⁶). El criterio de diseño era ≤ 1 m; se excede en 0.09 m.
                </p>
                <p>
                    <b>2. Congruencia.</b> R2 es la porción de R1 desde su iteración 25: se restauran el punto, la matriz BFGS, μ, la tolerancia del
                    subproblema, el radio de confianza y la penalización (<code>funtions/reanudar_trust_constr.py</code>). Si el código y la simulación son
                    deterministas, R2 debe repetir R1 exactamente: lo hace, con diferencia 0 en todos los controles de todos los iterados comunes. Prueba que
                    la cadena simulación → adjunto → optimizador no tiene azar ni estado oculto, y que las continuaciones de R1 (que pasó de su tope de 100
                    iteraciones hasta cumplir χ &lt; 10⁻⁴) son la misma corrida.
                </p>
                <p>
                    <b>3. Casos de referencia.</b> Se apaga una parte del problema para que la solución se conozca sin resolver EDP, y se corre el mismo
                    optimizador con el modelo completo (cada iteración: una simulación directa y una adjunta). Sin demanda, bombear solo cuesta y el tanque
                    no necesita agua: <InlineMath math="Q=0" />. Sin contaminación, <InlineMath math="J_m\equiv0" /> y los otros dos términos crecen con la
                    profundidad: el pozo sube a la cota de −200 m y los caudales son los del problema cuadrático{' '}
                    <InlineMath math="\min\sum Q_n^2" /> con el tanque y el ciclo (<code>experimentos/validacion_esperada.py</code>). Sin costos de
                    extracción ni de mantenimiento (<code>koppa = 0</code>, <code>peso_op = 0</code>, un peso nuevo y opcional de <InlineMath math="J_{\rm op}" /> que vale 1
                    por omisión), solo cuenta la calidad: el pozo debe alejarse de la pluma, que va por la capa superior.
                    Configuraciones aparte (<code>config/nitrato_vscale_malla_eje_g1_prom_h2_sin_demanda|sin_nitrato|sin_costos.json</code>); la estándar no se toca.
                    Las tres arrancan de los caudales iniciales con <InlineMath math="z_p^0=-700" /> m, el de la configuración (R1 arrancó en −600 m): la
                    solución esperada no depende del arranque. Lanzadas el 30-nov a las 5:55, en paralelo; cada iteración es una simulación directa y una
                    adjunta del modelo completo.
                </p>
                <p>
                    <b>Estado.</b> Los tres casos terminaron con <InlineMath math="\chi<10^{-4}" />; sin costos, el 30-nov. Sin demanda y sin contaminación se detuvieron el 30-nov a las
                    15:35, en las iteraciones 48 y 47 (<InlineMath math="\chi\approx10^{-3}" />), y a las 23:25 se reanudaron exactamente desde esos estados
                    guardados (el primer iterado de cada continuación repite el guardado: diferencia 0 en los controles, el mismo <InlineMath math="\hat J" />).
                    Sin demanda terminó el 1-dic a las 3:39 en la iteración acumulada 72 (<InlineMath math="\chi=5.4\cdot10^{-5}" />): el caudal máximo bajó
                    de 9.4·10⁻³ (iteración 28) y 1.2·10⁻³ (iteración 48) a 1.5·10⁻⁴ m²/s, y el tanque queda entre 500 y 501.2 m³. Sin contaminación terminó a
                    las 6:49 en la iteración acumulada 92 (<InlineMath math="\chi=9.0\cdot10^{-5}" />): <InlineMath math="z_p" /> a 1.6·10⁻⁵ m de −200 m,{' '}
                    <InlineMath math="\hat J" /> a 1.8·10⁻⁶ relativo del esperado y los caudales a 5.3·10⁻⁵ m²/s de los del problema cuadrático (en la
                    iteración 47 ya cumplía el criterio: 0.004 m y 5·10⁻⁴).
                </p>
                <h4>Lo que destapó el caso sin demanda</h4>
                <p>
                    Sin demanda, <InlineMath math="Q=0" />: no se extrae agua ni contaminante, así que lo esperable físicamente es que solo cuente el costo
                    de instalación y el pozo suba a −200 m. El optimizador lo deja en ≈ −396 m. No es un fallo del optimizador: en la tesis (cap. III,
                    ec. <code>eq:Jm</code>) y en el código, <InlineMath math="J_m=\int_0^T\!\int_\Omega g_\varepsilon(\mathbf x;z_p)\,C^2\,d\Omega\,dt" />{' '}
                    mide la concentración en el entorno del pozo y no contiene <InlineMath math="Q" />. Con <InlineMath math="Q=0" /> no se anula: sigue
                    alejando el pozo de la pluma, que va por la capa superior. En las cuentas, en −395.7 m <InlineMath math="J_{\rm inst}" /> = 0.144 y{' '}
                    <InlineMath math="\hat J" /> = 0.173, así que <InlineMath math="J_m\approx0.028" />; en −200 m <InlineMath math="J_{\rm inst}" /> bajaría a
                    0.067, y −396 m solo gana si <InlineMath math="J_m(-200)" /> pasa de ≈ 0.105. Con demanda (<InlineMath math="Q>0" /> siempre)
                    <InlineMath math="J_m" /> funciona como indicador de la calidad del agua que se extrae; en el límite <InlineMath math="Q=0" /> se ve que no
                    es contaminante extraído. <b>Decisión (30-nov): se mantiene <InlineMath math="J_m" /> tal como está.</b> Ponderarlo por la extracción
                    (p. ej. <InlineMath math="\int_0^T Q(t)\int_\Omega g_\varepsilon C^2\,d\Omega\,dt" />) sería otro modelo: nuevo adjunto, nueva
                    verificación del gradiente y la serie 34 completa de nuevo. Con este <InlineMath math="J_m" />, el <InlineMath math="z_p" /> del caso sin
                    demanda no tiene un valor cerrado: lo fija el equilibrio entre <InlineMath math="J_m" /> y <InlineMath math="J_{\rm inst}" />, y el caso
                    se juzga solo por <InlineMath math="Q\to0" />.
                </p>
            </Notas>
        </SlideLayout>
    );
}
