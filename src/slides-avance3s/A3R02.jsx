import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { ESTADOS, Marca } from '../slides-avance3/estado.jsx';
import { BLOQUE } from './optimoBloque.js';

// Objetivos y estado, versión simplificada (copia de slides-avance3/A3D17.jsx con la misma estructura): solo la línea MRMT
// por bloques con elementos finitos y su optimización; sin la comparación de discretizaciones ni de modelos. Revisión del
// 28-nov-2026: cinco objetivos (el de la discretización se funde con el del modelo); los dos primeros, «Realizado».
// Términos del estado (sin «hecho»): completado = terminado y verificado; realizado = terminado, pendiente de la revisión
// del documento o de un parámetro provisional; en desarrollo = en marcha, con resultados preliminares; pendiente = sin
// empezar. Fila 3 según BLOQUE.chi: «Realizado» cuando la corrida principal de la serie 34 cumple χ < 10⁻⁴ (29-nov-2026,
// iterado 176; S_s = φ sigue provisional), «En desarrollo» mientras no. 2-dic: estado al 2-dic (casos de referencia cerrados el
// 1-dic; verificación del gradiente en el óptimo con 10 direcciones el 2-dic).
const general = 'Formular, resolver numéricamente y optimizar el bombeo de un pozo (caudal y profundidad) con un modelo de transferencia de masa multitasa (MRMT), discretizado por elementos finitos, resuelto por bloques y con el gradiente adjunto.';
const generalPub = 'Optimizar caudal y profundidad del pozo con el gradiente adjunto del modelo MRMT por bloques (elementos finitos).';

const CONV = BLOQUE.chi < 1e-4, R3 = BLOQUE.consistencia && BLOQUE.consistencia.zp200;
const objetivos = [
    { t: 'Implementar modelo MRMT (FEniCS)', e: 'rea', nota: <><InlineMath math="S_s=\phi" /> es provisional; el capítulo está en revisión</> },
    { t: 'Sistema adjunto y gradiente verificado', e: 'rea', nota: 'en el óptimo, 10 direcciones al azar: la diferencia con las diferencias finitas cae como δ² (pendiente 2.01; 2-dic)' },
    { t: 'Optimización del caudal y la profundidad con bomba y tanque', p: 'Optimización con bomba y tanque', e: CONV ? 'rea' : 'des',
      nota: CONV ? `convergió en el iterado ${BLOQUE.nit} (χ < 10⁻⁴); S_s = φ provisional` : `resultado preliminar en el iterado ${BLOQUE.nit}; la corrida sigue hasta χ < 10⁻⁴` },
    { t: 'Frente de Pareto (barrido del peso γ de la calidad)', p: 'Frente de Pareto (barrido de γ)', e: 'pen' },
    { t: 'Artículo de optimización', e: 'des', nota: CONV ? 'borrador; faltan los resultados de la serie 34' : 'borrador; faltan los resultados definitivos' },
];
const cfg = {
    com: { m: 'com', label: 'Completado' },
    rea: { m: 'pre', label: 'Realizado' },
    des: { m: 'des', label: 'En desarrollo' },
    pen: { m: 'pen', label: 'Pendiente' },
};

export default function A3R02({ theme = 'dark' }) {
    return (
        <SlideLayout title="Objetivos y estado de avance" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 4px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-muted)' }}>Objetivo general</p>
            <p className="a3-completa" style={{ margin: '0 0 18px', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.4 }}>{general}</p>
            <p className="a3-publica" style={{ margin: '0 0 18px', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.4 }}>{generalPub}</p>
            <div style={{ display: 'flex', flexDirection: 'column', borderTop: '2px solid var(--sl-text)', borderBottom: '2px solid var(--sl-text)' }}>
                {objetivos.map((o, i) => {
                    const c = cfg[o.e], color = ESTADOS[c.m].c;
                    return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 6px',
                                              borderTop: i ? '1px solid var(--a3-filete, #C9D3DB)' : 'none' }}>
                            <Marca e={c.m} size={18} />
                            <span className="a3-completa" style={{ color: 'var(--sl-text)', fontSize: 'var(--a3-fs-cuerpo)', flex: 1, lineHeight: 1.3 }}>{o.t}</span>
                            <span className="a3-publica" style={{ color: 'var(--sl-text)', fontSize: 'var(--a3-fs-cuerpo)', flex: 1, lineHeight: 1.3 }}>{o.p || o.t}</span>
                            {o.nota && <span className="a3-completa" style={{ color: 'var(--sl-muted)', fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', textAlign: 'right', maxWidth: 380 }}>{o.nota}</span>}
                            <span style={{ color, fontSize: 'var(--a3-fs-etiqueta)', fontFamily: 'var(--a3-sans)', minWidth: 150, textAlign: 'right', fontWeight: 600 }}>{c.label}</span>
                        </div>
                    );
                })}
            </div>
            <p style={{ margin: '16px 0 0', padding: '2px 0 2px 12px', borderLeft: '3px solid var(--a3-pluma)', fontFamily: 'var(--a3-sans)',
                        fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)', lineHeight: 1.35 }}>
                {CONV ? <>
                    <span className="a3-completa">Estado al 2 de diciembre de 2026. La optimización del modelo por bloques cumplió el criterio de parada
                        (<InlineMath math="\chi<10^{-4}" />) y los tres casos de referencia coinciden con su solución conocida; faltan el frente de Pareto
                        y llevar los resultados a la tesis y al artículo.</span>
                    <span className="a3-publica">Estado al 2 de diciembre de 2026; la optimización convergió y los casos de referencia coinciden.</span>
                </> : <>
                    <span className="a3-completa">Estado al 28 de noviembre de 2026. La optimización del modelo por bloques sigue hasta cumplir el criterio
                        de parada; sus resultados son preliminares.</span>
                    <span className="a3-publica">Estado al 28 de noviembre de 2026; la optimización sigue en curso.</span>
                </>}
            </p>
            <Notas titulo="Estado de los objetivos: criterio">
                <p>
                    Completado: terminado y verificado. Realizado: terminado, pero pendiente de la revisión del documento o con un
                    parámetro provisional. En desarrollo: en marcha, con resultados preliminares. Pendiente: sin empezar.
                </p>
                <h4>Modelo MRMT (FEniCS): realizado</h4>
                <p>
                    Incluye la discretización: elementos finitos de Galerkin (<InlineMath math="h" /> y <InlineMath math="C_m" /> en P2), Euler implícito
                    con <InlineMath math="\Delta t=10" /> h y el esquema por bloques con complemento de Schur. El modelo está implementado y documentado,
                    pero <InlineMath math="S_s=\phi" /> [1/m] es una elección numérica provisional, mucho mayor que los valores de campo
                    (10⁻⁶–10⁻⁴ m⁻¹), y el capítulo se está corrigiendo.
                </p>
                <h4>Sistema adjunto y gradiente: realizado</h4>
                <p>
                    La derivada direccional del adjunto coincide con el cociente centrado de diferencias finitas en la configuración de la
                    optimización. En el óptimo de R1, en 10 direcciones al azar (2-dic, 160 simulaciones), la diferencia cae como{' '}
                    <InlineMath math="\delta^2" /> con pendiente 2.01 (entre 1.99 y 2.03) mientras el pozo se mueve menos de 5 cm; lo que se aparta de
                    la recta lo explican la ondulación de la malla del eje y el ruido de la simulación (lámina de verificación). Antes, en el control
                    inicial: al azar (barrido de δ de 0.3 a 10⁻⁴ del 29-nov, pendiente 1.95 hasta ~10⁻⁷ relativo), −∇Ĵ y la profundidad sola. Sigue
                    «realizado» y no «completado» por la revisión del capítulo.
                </p>
                <h4>Optimización: {CONV ? 'realizada' : 'en desarrollo'}</h4>
                <p>
                    Iterado {BLOQUE.nit}: <InlineMath math={`z_p=${String(BLOQUE.zp.toFixed(1)).replace('-', '-')}`} /> m,{' '}
                    <InlineMath math={`\\hat J=${BLOQUE.J.toFixed(4)}`} />, <InlineMath math={`\\chi=${BLOQUE.chi.toExponential(1).replace('e', '\\cdot10^{') + '}'}`} />.
                    {CONV ? <>
                        La corrida principal se detuvo por <InlineMath math="\chi<10^{-4}" />, no por un tope de iteraciones. La reanudación exacta desde
                        la iteración 25 repite la misma secuencia hasta el mismo óptimo (diferencia 0).
                        {R3 && <> El arranque en −200 m también convergió (iterado {R3.nit}): <InlineMath math={`\hat J=${R3.J.toFixed(5)}`} /> y{' '}
                            <InlineMath math={`z_p=${R3.zp.toFixed(1)}`} /> m, a {Math.abs(BLOQUE.zp - R3.zp).toFixed(1)} m de la principal y{' '}
                            {(100 * Math.abs(BLOQUE.J - R3.J) / R3.J).toFixed(4)} % en <InlineMath math="\hat J" />: <InlineMath math="\hat J" /> casi no
                            distingue <InlineMath math="z_p" /> a escala de un metro.</>}
                        {' '}Sigue «realizada» y no «completada» porque <InlineMath math="S_s=\phi" /> es provisional.
                    </> : <>
                        La corrida principal continúa hasta <InlineMath math="\chi<10^{-4}" />; las pruebas de consistencia (arranque en −200 m y
                        reanudación exacta desde la iteración 25) acompañan a la principal.
                    </>}
                </p>
            </Notas>
        </SlideLayout>
    );
}
