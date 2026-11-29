import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { VideoRejilla } from './rejilla.jsx';

// Los cinco adjuntos del modelo MRMT por bloques (versión simplificada). Revisión del 29-nov-2026 (pedido del usuario): los cinco
// campos adjuntos sincronizados en un solo video, rejilla 3 × 2 como la lámina de campos y sin flechas: ψ_h | −ψ_C; −ψ_im,1 |
// −ψ_im,2; −ψ_im,3 | barra de color (codigo/scripts/animar_rejilla_simplificada.py adjuntos). Paleta turbo de la investigación
// (codigo/view/plot.py), escala logarítmica simétrica, cada campo entre su máximo |ψ| en todos los cuadros; el video va de T a 0,
// como se resuelve el adjunto. Datos: data/output/simplificada_h2/inicial.npz (exportar_simplificada.py campos inicial … --adjunto;
// ψ_C y ψ_im en P2 interpolados a P1, ψ_im del vector dual con _campo_desde_dual). En inicial.npz las tres −ψ_im,r tienen la forma
// de −ψ_C (similitud coseno ≥ 0.997) y un cociente con ψ_C constante en el tiempo (≈ 3·10⁻⁶, 2·10⁻⁶ y 1·10⁻⁶: escala de la fila
// inmóvil en el código).
const T0 = 10, T1 = 720;                          // primer y último cuadro guardado [h]

export default function A3R10({ theme = 'dark' }) {
    return (
        <SlideLayout title="Los cinco adjuntos del modelo MRMT por bloques" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 4px', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.3 }}>
                Resueltos hacia atrás desde <InlineMath math="T" />: dónde y cuándo un cambio del estado afectaría al nitrato que capta el pozo.{' '}
                <InlineMath math="-\psi_C" /> es la zona de captura; las tres inmóviles tienen su forma.
            </p>
            <VideoRejilla nombre="adjuntos" theme={theme} t0={T0} t1={T1} adjunto />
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
                        cada inmóvil sigue a la móvil con menos de un paso de retraso: los cinco paneles lo muestran.</li>
                    <li><b>Escala de las inmóviles.</b> <InlineMath math="\psi_{{\rm im},r}/\psi_C" /> es constante en el tiempo (≈ 3·10⁻⁶, 2·10⁻⁶ y 1·10⁻⁶): es
                        la escala con que el código escribe la fila inmóvil (la actualización punto a punto, sin el peso{' '}
                        <InlineMath math="\phi R\eta_r/\Delta t" /> de la fila móvil), no un efecto físico. Normalizar cada panel por su máximo evita
                        compararlas con <InlineMath math="\psi_C" /> en magnitud.</li>
                </ul>
                <p>
                    Video (el procedimiento de la lámina de campos): los adjuntos del primer paso y de uno de cada dos pasos (37 cuadros), interpolados
                    linealmente a una rejilla regular de 800 × 237 puntos, recortados al dominio y, entre dos cuadros guardados, interpolados en el tiempo;
                    el video corre de <InlineMath math="T" /> a 0 a 40 h por segundo. Cada panel está normalizado por su propio máximo: comparan formas, no
                    magnitudes. Los adjuntos se calcularon con la misma resolución que da el gradiente de la optimización en el control inicial.
                </p>
            </Notas>
        </SlideLayout>
    );
}
