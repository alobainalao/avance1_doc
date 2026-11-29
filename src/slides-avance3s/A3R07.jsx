import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { ANIM } from './animBloque.js';
import { CAMPOS } from './camposBloque.js';
import { BLOQUE } from './optimoBloque.js';
import { Serie } from './campos.jsx';
import { useRelojCampos, useTiempo, Cuadro, BarraContinua, Controles } from './animacion.jsx';

// Campos del modelo MRMT por bloques (versión simplificada). Revisión del 28-nov-2026: cuatro animaciones continuas y
// sincronizadas con un solo reloj (animacion.jsx): carga h, velocidad de Darcy |u| y concentración móvil C_m en el control
// inicial de la optimización (z_p⁰ = −600 m, configuración nitrato_vscale_malla_eje_g1_prom_h2) y, en el cuarto panel, la
// concentración observada en el pozo, ∫δ_p C_m [mg/L], en cada uno de los 72 pasos, con el cursor en el mismo instante.
// Datos: ANIM.inicial (ráster de los cuadros guardados, uno cada 2 pasos; animBloque.js) y CAMPOS.inicial (serie del pozo;
// camposBloque.js), ambos de codigo/scripts/exportar_simplificada.py campos inicial … y exportar_simplificada_js.py.
const A = ANIM.inicial, D = CAMPOS.inicial;
const HPS = 40;                                   // horas de simulación por segundo: 30 días en 18 s

const Panel = ({ titulo, children, barra }) => (
    <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <p style={{ margin: 0, fontSize: 'var(--a3-fs-etiqueta)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-text)', fontWeight: 600 }}>{titulo}</p>
        {children}
        {barra}
    </div>
);

// Serie en el pozo con el cursor en el instante del reloj (se actualiza unas 12 veces por segundo).
function Pozo({ reloj, tdias }) {
    const { t } = useTiempo(reloj);
    return <Serie x={tdias} series={[{ n: 'c', y: D.Cpozo, c: 'var(--a3-pluma)' }]} ylabel="C en el pozo [mg/L]" t={t / 24} H={196} />;
}

export default function A3R07({ theme = 'dark' }) {
    const reloj = useRelojCampos(A ? A.t_h[0] : 0, A ? A.t_h[A.t_h.length - 1] : 1, HPS);
    if (!A || !D) {
        return (
            <SlideLayout title="Campos del modelo MRMT por bloques" theme={theme} justify="flex-start">
                <p style={{ color: 'var(--a3-pluma)', fontFamily: 'var(--a3-sans)' }}>Pendiente: campos del control inicial (exportar_simplificada.py).</p>
            </SlideLayout>
        );
    }
    const zp = D.x[D.x.length - 1];
    const tdias = D.t_pasos_h.map(t => t / 24);
    const comun = { reloj, t_h: A.t_h, nx: A.nx, ny: A.ny, zp };
    return (
        <SlideLayout title="Campos del modelo MRMT por bloques" theme={theme} justify="flex-start">
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, margin: '0 0 8px' }}>
                <p style={{ margin: 0, fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-muted)', flex: 1 }}>
                    Control inicial: <InlineMath math="Q^0(t)" /> de {Math.min(...BLOQUE.Q0).toFixed(2)} a {Math.max(...BLOQUE.Q0).toFixed(2)} m²/s,{' '}
                    <InlineMath math={`z_p^0=${Math.round(zp)}`} /> m · ○ fuente, ● pozo · los cuatro paneles muestran el mismo instante
                </p>
                <div style={{ flex: 1 }}><Controles reloj={reloj} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 34px', flex: 1, minHeight: 0 }}>
                <Panel titulo={<>Carga hidráulica <InlineMath math="h" /> [m]</>}
                       barra={<BarraContinua escala={A.H.escala} paleta="H" unidad="m" />}>
                    <Cuadro {...comun} campo={A.H} paleta="H" />
                </Panel>
                <Panel titulo={<>Velocidad de Darcy: <InlineMath math="|\mathbf u|" /> [m/día] y dirección de <InlineMath math="\mathbf u" /></>}
                       barra={<BarraContinua escala={A.U.escala} paleta="U" unidad="m/día" />}>
                    <Cuadro {...comun} campo={A.U} paleta="U" flechas={A.flechas} />
                </Panel>
                <Panel titulo={<>Contaminante móvil <InlineMath math="C_m" /> [mg/L de nitrato]</>}
                       barra={<BarraContinua escala={A.C.escala} paleta="C" unidad="mg/L" />}>
                    <Cuadro {...comun} campo={A.C} paleta="C" />
                </Panel>
                <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <p style={{ margin: 0, fontSize: 'var(--a3-fs-etiqueta)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-text)', fontWeight: 600 }}>
                        Pozo: concentración observada <InlineMath math="\int\delta_p\,C_m" /> [mg/L] en cada paso de 10 h
                    </p>
                    <Pozo reloj={reloj} tdias={tdias} />
                    <p style={{ margin: 0, fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-muted)', lineHeight: 1.3 }}>
                        El flujo da <InlineMath math="h" /> y <InlineMath math="\mathbf u" />; el transporte por bloques, <InlineMath math="C_m" />. La pluma llega al
                        pozo arrastrada por <InlineMath math="\mathbf u" />.
                    </p>
                </div>
            </div>
            <Notas titulo="Campos: de dónde salen y cómo se animan">
                <p>
                    Una simulación del modelo MRMT por bloques con la configuración de la optimización (malla con eje, <InlineMath math="h" /> y{' '}
                    <InlineMath math="C_m" /> en P2, <InlineMath math="\Delta t=10" /> h, 72 pasos) en el control inicial de la corrida principal. Se guardan
                    los campos del primer paso y de uno de cada dos pasos ({A.t_h.length} cuadros, de t = {A.t_h[0]} h a {A.t_h[A.t_h.length - 1]} h), interpolados a
                    los nodos P1; <InlineMath math="|\mathbf u|=|K_z(\alpha^2\partial_xh,\partial_zh)|" /> se evalúa del interpolante P1 de{' '}
                    <InlineMath math="h" /> en cada triángulo y se promedia en los nodos con pesos de área. <InlineMath math="C_m" /> se pasa a mg/L de nitrato
                    con el factor de escala de la fuente.
                </p>
                <p>
                    Animación: cada campo se rasteriza en una rejilla de {A.nx} × {A.ny} celdas (unos 31 m) y se cuantiza a 8 bits en su escala (lineal para{' '}
                    <InlineMath math="h" />, logarítmica para <InlineMath math="|\mathbf u|" /> y <InlineMath math="C_m" />, con mínimos de 10⁻³ m/día y 0.1 mg/L).
                    Un solo reloj recorre los 30 días en {Math.round(720 / HPS)} s; en cada instante el lienzo interpola linealmente, en esa escala, entre los dos
                    cuadros guardados que lo encierran, sin extrapolar. Los cuatro paneles leen el mismo reloj: muestran el mismo instante físico, y el
                    cursor del pozo marca ese instante sobre la serie de los 72 pasos. Clic en ❚❚ para detener; el deslizador lleva a cualquier instante.
                    Paletas de la investigación (turbo para <InlineMath math="h" /> y <InlineMath math="|\mathbf u|" />, gris en cero e inferno invertida para{' '}
                    <InlineMath math="C_m" />) y, sobre <InlineMath math="|\mathbf u|" />, las flechas de dirección de los videos: rejilla de 40 × 13 puntos,
                    largo fijo (solo la dirección de <InlineMath math="\mathbf u=-K_z(\alpha^2\partial_xh,\partial_zh)" />, con α = 2), interpoladas entre
                    los cuadros guardados con el mismo reloj.
                </p>
                <p>
                    La concentración en el pozo es <InlineMath math="\int\delta_pC_m\,d\Omega" />, con el mismo núcleo gaussiano (masa 1) del término de calidad
                    del funcional, en cada paso de tiempo (no se interpola). Las regiones inmóviles no se dibujan: su máximo en los cuadros es{' '}
                    {D.Cim_max.map(v => v.toFixed(0)).join(', ')} mg/L y su comportamiento ya se conoce.
                </p>
            </Notas>
        </SlideLayout>
    );
}
