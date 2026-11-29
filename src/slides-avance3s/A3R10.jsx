import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { ANIM } from './animBloque.js';
import { CAMPOS } from './camposBloque.js';
import { useRelojCampos, Cuadro, BarraContinua, Controles } from './animacion.jsx';

// Los adjuntos del modelo MRMT por bloques (versión simplificada). Revisión del 28-nov-2026 (2.ª): ψ_h y −ψ_C grandes, con
// las flechas de dirección de u sobre −ψ_C, y UNA sola inmóvil (la más lenta, r = 3): en inicial.npz las tres −ψ_im,r tienen
// la forma de −ψ_C (similitud coseno ≥ 0.997 en todos los cuadros; τ_r = 4–14 h ≪ T = 30 días) y un cociente con ψ_C
// constante en el tiempo (≈ 3·10⁻⁶, 2·10⁻⁶ y 1·10⁻⁶: el código escribe la fila inmóvil como la actualización punto a punto,
// sin el peso φRη_r/Δt de la fila móvil). Un solo reloj (animacion.jsx) que va de T a 0, como el adjunto; el rótulo es t.
// Paleta turbo de la investigación (codigo/view/plot.py), escala logarítmica simétrica, cada campo entre su máximo |ψ| en
// todos los cuadros. Datos: ANIM.inicial (exportar_simplificada.py campos inicial … --adjunto; ψ_C y ψ_im en P2
// interpolados a P1, ψ_im del vector dual con _campo_desde_dual).
const A = ANIM.inicial, D = CAMPOS.inicial;
const TAU = ['4.2 h', '5.6 h', '13.9 h'];
const HPS = 40;                                   // horas por segundo: los 30 días hacia atrás en 18 s

const Panel = ({ titulo, children }) => (
    <div style={{ minWidth: 0 }}>
        <p style={{ margin: '0 0 1px', fontSize: 'var(--a3-fs-etiqueta)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-text)', fontWeight: 600 }}>{titulo}</p>
        {children}
    </div>
);

export default function A3R10({ theme = 'dark' }) {
    const T = A && A.t_adj_h ? A.t_adj_h : [0, 1];
    const reloj = useRelojCampos(T[0], T[T.length - 1], HPS, true);
    if (!A || !A.psiH || !D) {
        return (
            <SlideLayout title="Los adjuntos del modelo MRMT por bloques" theme={theme} justify="flex-start">
                <p style={{ color: 'var(--a3-pluma)', fontFamily: 'var(--a3-sans)' }}>Pendiente: adjuntos del control inicial (exportar_simplificada.py … --adjunto).</p>
            </SlideLayout>
        );
    }
    const zp = D.x[D.x.length - 1];
    const comun = { reloj, t_h: A.t_adj_h, nx: A.nx, ny: A.ny, zp, paleta: 'adj' };
    // flechas de u en los mismos instantes que los adjuntos (los cuadros del estado que coinciden con t_adj_h)
    const flechas = A.flechas && { ...A.flechas, cuadros: A.t_adj_h.map(t => A.flechas.cuadros[A.t_h.indexOf(t)]) };
    return (
        <SlideLayout title="Los adjuntos del modelo MRMT por bloques" theme={theme} justify="flex-start">
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, margin: '0 0 6px' }}>
                <p style={{ margin: 0, fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.3, flex: 1.2 }}>
                    Resueltos hacia atrás desde <InlineMath math="T" />: dónde y cuándo un cambio del estado afectaría al nitrato que capta el pozo.
                </p>
                <div style={{ flex: 1 }}><Controles reloj={reloj} rotulo="(de T hacia 0)" /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 30px' }}>
                <Panel titulo={<>Flujo, <InlineMath math="\psi_h" /></>}><Cuadro {...comun} campo={A.psiH} /></Panel>
                <Panel titulo={<>Región móvil, <InlineMath math="-\psi_C" />, y dirección de <InlineMath math="\mathbf u" /></>}>
                    <Cuadro {...comun} campo={A.psiC} flechas={flechas} />
                </Panel>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 30px', marginTop: 8, alignItems: 'start' }}>
                <Panel titulo={<>Inmóvil más lenta, <InlineMath math="-\psi_{{\rm im},3}" /> <span style={{ fontWeight: 400, color: 'var(--sl-muted)' }}>(τ = {TAU[2]})</span></>}>
                    <Cuadro {...comun} campo={A.psiIm[2]} />
                </Panel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 4 }}>
                    <p style={{ margin: 0, fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-text)', lineHeight: 1.4 }}>
                        <InlineMath math="-\psi_C" /> es la zona de captura del pozo: crece de unos 120 m en <InlineMath math="T" /> a unos 540 m treinta días
                        antes, casi igual hacia los dos lados, porque el bombeo domina al flujo regional.
                    </p>
                    <p style={{ margin: 0, fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-text)', lineHeight: 1.4 }}>
                        Las tres inmóviles tienen la forma de <InlineMath math="-\psi_C" />: intercambian en {TAU[0]} a {TAU[2]}, mucho menos que{' '}
                        <InlineMath math="T=30" /> días. Se muestra la más lenta.
                    </p>
                    <BarraContinua escala={A.psiH.escala} paleta="adj" unidad="ψ / máx |ψ|" ancho={400} normalizada />
                    <p style={{ margin: 0, fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-muted)', lineHeight: 1.3 }}>
                        Control inicial; cada campo entre su máximo |ψ| en todos los cuadros, escala logarítmica simétrica.
                    </p>
                </div>
            </div>
            <Notas titulo="Cómo leer los adjuntos">
                <p>
                    <InlineMath math="\psi_C" /> es el multiplicador de la ecuación móvil: su valor en un punto y un instante mide cuánto cambiaría el término de
                    calidad <InlineMath math="J_m" /> si se añadiera nitrato allí y entonces. Es negativo con la convención{' '}
                    <InlineMath math="L=J+\langle R,\psi\rangle" />; se dibuja <InlineMath math="-\psi_C" />. Nace en el pozo (fuente{' '}
                    <InlineMath math="\partial J_m/\partial C_m" />) y viaja hacia atrás en el tiempo y aguas arriba: por eso el reloj de esta lámina corre
                    de <InlineMath math="T" /> a 0.
                </p>
                <p>
                    Los tres <InlineMath math="\psi_{{\rm im},r}" /> solo se alimentan de <InlineMath math="\psi_C" /> por el intercambio: el nitrato guardado en
                    una región inmóvil llega al pozo con retraso. <InlineMath math="\psi_h" /> recoge el efecto de la carga sobre el transporte (por{' '}
                    <InlineMath math="\mathbf u" /> y por el almacenamiento) y da la sensibilidad a <InlineMath math="Q" /> y a <InlineMath math="z_p" />.
                </p>
                <h4>Qué muestran los datos (inicial.npz, control inicial)</h4>
                <ul>
                    <li><b>Zona de captura.</b> La región con <InlineMath math="|\psi_C|" /> mayor que el 1 % de su máximo mide unos ±120 m alrededor del pozo
                        en <InlineMath math="t=T" /> y unos ±540 m en <InlineMath math="t=10" /> h, casi simétrica en <InlineMath math="x" />: el pozo atrae desde
                        todos los lados más de lo que el gradiente regional (1.4 m de carga en 6 km) desplaza. Al ir hacia atrás, el máximo sube hasta unos 270 m
                        sobre el pozo, hacia la capa por donde llega la pluma. El máximo de <InlineMath math="|\psi_C|" /> solo cambia un factor 2 en los 30 días.</li>
                    <li><b>Inmóviles.</b> Similitud coseno entre <InlineMath math="\psi_{{\rm im},r}" /> y <InlineMath math="\psi_C" /> ≥ 0.997 en todos los
                        cuadros: con <InlineMath math="\tau_r" /> = 4.2, 5.6 y 13.9 h frente a <InlineMath math="\Delta t=10" /> h y <InlineMath math="T=30" /> días,
                        cada inmóvil sigue a la móvil con menos de un paso de retraso. Por eso la lámina muestra solo la más lenta.</li>
                    <li><b>Escala de las inmóviles.</b> <InlineMath math="\psi_{{\rm im},r}/\psi_C" /> es constante en el tiempo (≈ 3·10⁻⁶, 2·10⁻⁶ y 1·10⁻⁶): es
                        la escala con que el código escribe la fila inmóvil (la actualización punto a punto, sin el peso{' '}
                        <InlineMath math="\phi R\eta_r/\Delta t" /> de la fila móvil), no un efecto físico. Normalizar cada panel por su máximo evita
                        compararlas con <InlineMath math="\psi_C" /> en magnitud.</li>
                </ul>
                <p>
                    Animación: los adjuntos se guardan en uno de cada cuatro pasos ({A.t_adj_h.length} cuadros) y se rasterizan en {A.nx} × {A.ny} celdas; en cada
                    instante el lienzo interpola linealmente, en la escala logarítmica simétrica, entre los dos cuadros que lo encierran. Cada panel está
                    normalizado por su propio máximo: comparan formas, no magnitudes. Sobre <InlineMath math="-\psi_C" />, las flechas de dirección de{' '}
                    <InlineMath math="\mathbf u" /> de la lámina de campos: el adjunto viaja contra ellas. Los adjuntos se calcularon con la misma resolución que da el gradiente de la
                    optimización en el control inicial.
                </p>
            </Notas>
        </SlideLayout>
    );
}
