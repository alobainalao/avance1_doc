import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { VideoRejilla } from './rejilla.jsx';

// Campos del modelo MRMT por bloques (versión simplificada). Revisión del 29-nov-2026 (pedido del usuario): rejilla 3 × 2 en un
// solo video, con el procedimiento de las rejillas de antes (codigo/scripts/animate_grid.py en e800350; ahora
// codigo/scripts/animar_rejilla_simplificada.py campos avance3): h | |u| con las flechas de dirección; C_m | C_im,1; C_im,2 | C_im,3.
// Revisión del 30-nov (pedido del usuario: «no muestra los resultados exactos» de las láminas 12–14 del avance 3): los mismos
// datos y escalas que esas láminas (grid3_H/V/C de animate_grid_3col.py), es decir, la corrida estándar del modelo por bloques con
// elementos finitos en la malla con conos (data/output/experimentos/MC_malla_conos/MC2_mrmt_block/fenicsx/simulation_results.npz):
// fila «MRMT Bloque», columna «FEniCS — FEM», más las tres C_im por separado. Antes: el control inicial de la optimización
// (simplificada_h2/inicial.npz). Videos en public/videos/simplificada/campos_{claro,oscuro}.mp4.
const T0 = 5, T1 = 720;                           // primer y último paso guardado [h]

export default function A3R07({ theme = 'dark' }) {
    return (
        <SlideLayout title="Campos del modelo MRMT por bloques" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 4px', fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-muted)' }}>
                Los resultados de las láminas 12–14 del avance 3: corrida estándar, caudal de referencia 0.3 m²/s,{' '}
                <InlineMath math="z_p=-700" /> m, <InlineMath math="\Delta t=5" /> h, mismas escalas · ○ fuente, ● pozo · los seis paneles en el mismo instante
            </p>
            <VideoRejilla nombre="campos" theme={theme} t0={T0} t1={T1} />
            <Notas titulo="Campos: de dónde salen y cómo se animan">
                <p>
                    Son los datos de las láminas 12–14 del avance 3 (rejillas 3 × 3 de RBF-FD frente a elementos finitos): la corrida estándar del modelo
                    MRMT por bloques con elementos finitos en la malla con conos, caudal de referencia 0.3 m²/s, <InlineMath math="z_p=-700" /> m,{' '}
                    <InlineMath math="\Delta t=5" /> h y 144 pasos (30 días), todos guardados. Esta lámina muestra la fila «MRMT Bloque», columna «FEniCS — FEM»,
                    de aquellos videos, y añade las tres concentraciones inmóviles por separado (el avance 3 no las mostraba). No es el control de la
                    optimización: allí el caudal va de 0.10 a 0.15 m²/s y el pozo arranca en −600 m.
                </p>
                <p>
                    Mismas escalas que el avance 3: <InlineMath math="h" /> de 305 a 309 m (en los datos va de 306.8 a 310.6 m: satura a la derecha, del lado
                    de la fuente); <InlineMath math="|\mathbf u|" /> lineal de 0 a 4.5·10⁻⁴ m/s (satura junto al pozo, donde llega a 6·10⁻³ m/s, y en la capa
                    superior: así se marca la elipse del pozo); <InlineMath math="C_m" /> y las tres <InlineMath math="C_{{\rm im},r}" /> de 0 a
                    7.6·10⁻¹¹ kg/m³, en las unidades del modelo (es lineal en <InlineMath math="C" />), una sola escala para compararlas en magnitud (máximos:
                    5.7·10⁻¹¹ en la móvil; 4.8, 4.6 y 3.9·10⁻¹¹ en las inmóviles). Lo que sale de la escala se pinta con el color del extremo, como en el
                    avance 3. Paletas de la investigación
                    (turbo para <InlineMath math="h" /> y <InlineMath math="|\mathbf u|" />, gris + inferno invertida para las concentraciones).
                </p>
                <p>
                    Video: cada campo se interpola linealmente, con la triangulación de Delaunay de sus nodos (la del avance 3), a una rejilla regular de
                    800 × 237 puntos y se recorta al pentágono del dominio; <InlineMath math="h" />, <InlineMath math="C_m" /> y{' '}
                    <InlineMath math="|\mathbf u|" /> están en los vértices y las <InlineMath math="C_{{\rm im},r}" /> en los grados de libertad P2. Flechas: las
                    del avance 3, rejilla de 45 × 14 puntos con la dirección de la <InlineMath math="\mathbf u" /> calculada por el código, largo fijo. Entre dos
                    pasos el campo se interpola linealmente en el tiempo; el video avanza a 40 h por segundo (30 días en unos 18 s). Al ser un solo video, los
                    seis paneles están sincronizados; ❚❚ lo detiene y el deslizador lleva a cualquier instante.
                </p>
                <p>
                    Lectura: el flujo da <InlineMath math="h" /> y <InlineMath math="\mathbf u" />; el transporte por bloques, <InlineMath math="C_m" /> y las
                    inmóviles. La pluma sale de la fuente (○), la arrastra <InlineMath math="\mathbf u" /> hacia el pozo y las inmóviles la siguen con un retraso
                    de horas (<InlineMath math="\tau_r" /> = 4.2, 5.6 y 13.9 h), más atenuada cuanto más lenta es la región: en t = 20 h la suma nodal de{' '}
                    <InlineMath math="C_{{\rm im},r}" /> es 1.00, 0.99 y 0.78 veces la de <InlineMath math="C_m" />; desde t ≈ 120 h las cuatro coinciden
                    dentro del 1 %, por eso los cuatro paneles se ven casi iguales.
                </p>
            </Notas>
        </SlideLayout>
    );
}
