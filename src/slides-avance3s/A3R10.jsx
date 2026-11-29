import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { ANIM } from './animBloque.js';
import { CAMPOS } from './camposBloque.js';
import { useRelojCampos, Cuadro, BarraContinua, Controles } from './animacion.jsx';

// Los cinco adjuntos del modelo MRMT por bloques (versión simplificada). Revisión del 28-nov-2026: cinco animaciones
// continuas y sincronizadas con un solo reloj (animacion.jsx) que corre hacia atrás, como el adjunto: ψ_h, −ψ_C y −ψ_im,r
// (r = 1, 2, 3) en el control inicial de la optimización, de t = T = 30 días a t = 0. Cada campo entre su máximo |ψ| en
// todos los cuadros (adimensional; escala logarítmica simétrica, |ψ| < 1 % del máximo en el color central; paleta turbo de la investigación): la forma, no la
// magnitud. Datos: ANIM.inicial (exportar_simplificada.py campos inicial … --adjunto; ψ_C y ψ_im en P2 interpolados a P1,
// ψ_im del vector dual con _campo_desde_dual).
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
            <SlideLayout title="Los cinco adjuntos del modelo MRMT por bloques" theme={theme} justify="flex-start">
                <p style={{ color: 'var(--a3-pluma)', fontFamily: 'var(--a3-sans)' }}>Pendiente: adjuntos del control inicial (exportar_simplificada.py … --adjunto).</p>
            </SlideLayout>
        );
    }
    const zp = D.x[D.x.length - 1];
    const comun = { reloj, t_h: A.t_adj_h, nx: A.nx, ny: A.ny, zp, paleta: 'adj' };
    return (
        <SlideLayout title="Los cinco adjuntos del modelo MRMT por bloques" theme={theme} justify="flex-start">
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, margin: '0 0 6px' }}>
                <p style={{ margin: 0, fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.3, flex: 1.2 }}>
                    Un adjunto por variable de estado, resueltos hacia atrás desde <InlineMath math="T" />: dónde y cuándo un cambio del estado afectaría
                    al nitrato que capta el pozo.
                </p>
                <div style={{ flex: 1 }}><Controles reloj={reloj} rotulo="(hacia atrás)" /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 30px' }}>
                <Panel titulo={<>Flujo, <InlineMath math="\psi_h" /></>}><Cuadro {...comun} campo={A.psiH} /></Panel>
                <Panel titulo={<>Región móvil, <InlineMath math="-\psi_C" /></>}><Cuadro {...comun} campo={A.psiC} /></Panel>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px 22px', marginTop: 4 }}>
                {A.psiIm.map((c, r) => (
                    <Panel key={r} titulo={<>Inmóvil {r + 1}, <InlineMath math={`-\\psi_{{\\rm im},${r + 1}}`} /> <span style={{ fontWeight: 400, color: 'var(--sl-muted)' }}>(τ = {TAU[r]})</span></>}>
                        <Cuadro {...comun} campo={c} />
                    </Panel>
                ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 6 }}>
                <BarraContinua escala={A.psiH.escala} paleta="adj" unidad="ψ / máx |ψ|" ancho={420} normalizada />
                <p style={{ margin: 0, fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-muted)', flex: 1 }}>
                    Control inicial de la optimización; cada campo normalizado por su máximo en todos los cuadros (escala logarítmica simétrica, |ψ| &lt; 1 % del
                    máximo en el color central). Los cinco paneles muestran el mismo instante.
                </p>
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
                <p>
                    Animación: los adjuntos se guardan en uno de cada cuatro pasos ({A.t_adj_h.length} cuadros) y se rasterizan en {A.nx} × {A.ny} celdas; en cada
                    instante el lienzo interpola linealmente, en la escala logarítmica simétrica, entre los dos cuadros que lo encierran. Cada panel está
                    normalizado por su propio máximo: comparan formas, no magnitudes. Los adjuntos se calcularon con la misma resolución que da el gradiente de la
                    optimización en el control inicial.
                </p>
            </Notas>
        </SlideLayout>
    );
}
