import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { VideoRejilla } from './rejilla.jsx';

// Los cinco adjuntos del modelo MRMT por bloques (versión simplificada). Revisión del 29-nov-2026 (pedido del usuario): los cinco
// campos adjuntos sincronizados en un solo video, rejilla 3 × 2 como la lámina de campos y sin flechas: ψ_h | −ψ_C; −ψ_im,1 |
// −ψ_im,2; −ψ_im,3 | barras de color (codigo/scripts/animar_rejilla_simplificada.py adjuntos avance3); el video va de T a 0, como se
// resuelve el adjunto. Revisión del 30-nov (pedido del usuario: «algo similar con los adjuntos», como la lámina de campos con las
// láminas 12–14): los datos y las escalas de las láminas 23–25 del avance 3 (grid3_adj_H/adj_C/adj_Ci de animate_grid_3col.py), es
// decir, los adjuntos de la corrida estándar del modelo por bloques con elementos finitos en la malla con conos
// (data/output/fenicsx/data/real/mrmt_block/comparison/adjoint_results.npz, 13-nov). ψ_h YlOrRd en potencia 0.35 y −ψ_C, −ψ_im,r
// magma_r logarítmica de 4 décadas bajo el tope de cada uno (percentil 99.9 sobre los casos de cada video del avance 3,
// simplificada_h2/topes_avance3.json). Antes: el control inicial de la optimización (simplificada_h2/inicial.npz), cada campo
// entre su máximo con turbo. Las cifras de las notas son de estos datos (scratchpad stats_adj_a3.py del 30-nov).
const T0 = 5, T1 = 720;                           // primer y último paso guardado [h]

export default function A3R10({ theme = 'dark' }) {
    return (
        <SlideLayout title="Los cinco adjuntos del modelo MRMT por bloques" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 4px', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.3 }}>
                Los adjuntos de las láminas 23–25 del avance 3 (misma corrida que la lámina de campos, mismas escalas), resueltos hacia atrás desde{' '}
                <InlineMath math="T" />. <InlineMath math="-\psi_C" /> es la zona de captura; las tres inmóviles tienen su forma.
            </p>
            <VideoRejilla nombre="adjuntos" theme={theme} t0={T0} t1={T1} adjunto />
            <Notas titulo="Cómo leer los adjuntos">
                <p>
                    <InlineMath math="\psi_C" /> es el multiplicador de la ecuación móvil: su valor en un punto y un instante mide cuánto cambiaría el término de
                    calidad <InlineMath math="J_m" /> si se añadiera nitrato allí y entonces. Es negativo con la convención{' '}
                    <InlineMath math="L=J+\langle\psi,e\rangle" /> de la lámina 14 (la misma del código); se dibuja <InlineMath math="-\psi_C" />. Nace en el pozo (fuente{' '}
                    <InlineMath math="\partial J_m/\partial C_m" />) y viaja hacia atrás en el tiempo y aguas arriba: por eso el reloj de esta lámina corre
                    de <InlineMath math="T" /> a 0.
                </p>
                <p>
                    Los tres <InlineMath math="\psi_{{\rm im},r}" /> solo se alimentan de <InlineMath math="\psi_C" /> por el intercambio: el nitrato guardado en
                    una región inmóvil llega al pozo con retraso. <InlineMath math="\psi_h" /> recoge el efecto de la carga sobre el transporte (por{' '}
                    <InlineMath math="\mathbf u" /> y por el almacenamiento) y da la sensibilidad a <InlineMath math="Q" /> y a <InlineMath math="z_p" />.
                </p>
                <p>
                    Datos y escalas: los de las láminas 23–25 del avance 3 (fila «MRMT Bloque», columna «FEniCS — FEM»), adjuntos de la corrida estándar de
                    la lámina de campos (caudal de referencia 0.3 m²/s, <InlineMath math="z_p=-700" /> m, <InlineMath math="\Delta t=5" /> h, 144 pasos).
                    Como allí: <InlineMath math="\psi_h" /> con YlOrRd en escala de potencia 0.35 de 0 a su tope; <InlineMath math="-\psi_C" /> y cada{' '}
                    <InlineMath math="-\psi_{{\rm im},r}" /> con magma invertida en escala logarítmica de 4 décadas bajo su propio tope (lo menor, ceros y
                    negativos incluidos, va al color claro). El tope de cada video del avance 3 es el percentil 99.9 de sus valores en todos los pasos y
                    casos (los dos códigos y los modelos con ese campo); cada panel lo indica. Valores tal como los guardó el código: mismo signo que el <InlineMath math="\psi" /> de la lámina 14; la escala
                    lleva el factor de la cuadratura en el tiempo y, en las inmóviles, la forma en que se escribe su fila.
                </p>
                <h4>Qué muestran los datos</h4>
                <ul>
                    <li><b>Zona de captura.</b> La región con <InlineMath math="|\psi_C|" /> mayor que el 1 % de su máximo mide unos ±150 m alrededor del pozo
                        en <InlineMath math="t=T" /> (de 70 m bajo el pozo a 110 m sobre él) y crece hacia atrás: unos ±620 m a mitad del periodo y ±770 m en{' '}
                        <InlineMath math="t=5" /> h, de 300 m bajo el pozo a 620 m sobre él, casi simétrica en <InlineMath math="x" />. Al ir hacia atrás, el
                        máximo sube a unos 270 m sobre el pozo (en <InlineMath math="t=5" /> h, además, 490 m a su izquierda). El máximo de{' '}
                        <InlineMath math="|\psi_C|" /> solo cambia un factor 1.7 en los 30 días.</li>
                    <li><b>Inmóviles.</b> Similitud coseno entre <InlineMath math="\psi_{{\rm im},r}" /> y <InlineMath math="\psi_C" /> ≥ 0.994 en todos los
                        pasos (mediana 0.998–0.999): con <InlineMath math="\tau_r" /> = 4.2, 5.6 y 13.9 h frente a <InlineMath math="T=30" /> días, cada inmóvil
                        sigue a la móvil con un retraso de horas: los cinco paneles lo muestran.</li>
                    <li><b>Escala de las inmóviles.</b> <InlineMath math="\|\psi_{{\rm im},r}\|/\|\psi_C\|" /> ≈ 6·10⁻⁶, 4·10⁻⁶ y 2·10⁻⁶ (mediana en el
                        tiempo; entre 4 y 7·10⁻⁶, 2 y 5·10⁻⁶, 0.5 y 2.3·10⁻⁶). La mayor parte de ese factor es la escala con que el código escribe la fila
                        inmóvil (la actualización punto a punto, sin el peso <InlineMath math="\phi R\eta_r/\Delta t" /> de la fila móvil), no un efecto
                        físico: por eso, como en el avance 3, cada panel lleva su propio tope.</li>
                    <li><b>Signos.</b> <InlineMath math="\psi_C" /> es negativo donde importa (mínimo −5.0·10⁻¹²; los valores positivos no pasan de
                        8·10⁻¹⁴) y en la escala logarítmica van al color claro. <InlineMath math="\psi_h" /> toma los dos signos (de −1.2·10⁻²³ a
                        9.9·10⁻²⁴); su escala empieza en 0, como en el avance 3, así que lo negativo también se pinta con el color claro.</li>
                </ul>
                <p>
                    Video (el procedimiento de la lámina de campos): los adjuntos de los 144 pasos, interpolados linealmente con la triangulación de Delaunay
                    de sus nodos (la del avance 3) a una rejilla regular de 800 × 237 puntos, recortados al dominio y, entre dos pasos, interpolados en el
                    tiempo; el video corre de <InlineMath math="T" /> a 0 a 40 h por segundo.
                </p>
            </Notas>
        </SlideLayout>
    );
}
