import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { BLOQUE } from './optimoBloque.js';
import { VideoRejilla } from './rejilla.jsx';

// Campos del modelo MRMT por bloques (versión simplificada). Revisión del 29-nov-2026 (pedido del usuario): rejilla 3 × 2 en un
// solo video, con el procedimiento de las rejillas de antes (codigo/scripts/animate_grid.py en e800350; ahora
// codigo/scripts/animar_rejilla_simplificada.py campos): h | |u| con las flechas de dirección; C_m | C_im,1; C_im,2 | C_im,3, en
// el control inicial de la optimización (z_p⁰ = −600 m, configuración nitrato_vscale_malla_eje_g1_prom_h2). Datos:
// data/output/simplificada_h2/inicial.npz (exportar_simplificada.py campos inicial … --adjunto; un cuadro cada 2 pasos).
// Videos en public/videos/simplificada/campos_{claro,oscuro}.mp4. Sale la serie del pozo (el usuario eligió los seis campos).
const T0 = 10, T1 = 720;                          // primer y último cuadro guardado [h]

export default function A3R07({ theme = 'dark' }) {
    return (
        <SlideLayout title="Campos del modelo MRMT por bloques" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 4px', fontSize: 'var(--a3-fs-nota)', fontFamily: 'var(--a3-sans)', color: 'var(--sl-muted)' }}>
                Control inicial: <InlineMath math="Q^0(t)" /> de {Math.min(...BLOQUE.Q0).toFixed(2)} a {Math.max(...BLOQUE.Q0).toFixed(2)} m²/s,{' '}
                <InlineMath math={`z_p^0=${Math.round(BLOQUE.zp0)}`} /> m · ○ fuente, ● pozo · los seis paneles muestran el mismo instante
            </p>
            <VideoRejilla nombre="campos" theme={theme} t0={T0} t1={T1} />
            <Notas titulo="Campos: de dónde salen y cómo se animan">
                <p>
                    Una simulación del modelo MRMT por bloques con la configuración de la optimización (malla con eje, <InlineMath math="h" /> y{' '}
                    <InlineMath math="C_m" /> en P2, <InlineMath math="\Delta t=10" /> h, 72 pasos) en el control inicial de la corrida principal. Se guardan
                    los campos del primer paso y de uno de cada dos pasos (37 cuadros, de t = 10 h a 720 h), interpolados a los nodos P1;{' '}
                    <InlineMath math="|\mathbf u|=|K_z(\alpha^2\partial_xh,\partial_zh)|" /> se evalúa del interpolante P1 de <InlineMath math="h" /> en cada
                    triángulo y se promedia en los nodos con pesos de área. Las concentraciones se pasan a mg/L de nitrato con el factor de escala de la fuente.
                </p>
                <p>
                    Video (el procedimiento de las rejillas 3 × 2 de antes): cada panel interpola linealmente el campo P1 a una rejilla regular de 800 × 237
                    puntos, lo pinta con la paleta de la investigación y lo recorta al pentágono del dominio; la figura tiene la relación de aspecto del
                    dominio (3.38) y los ejes no llevan marcas. Escalas lineales, como en los videos de la investigación: <InlineMath math="h" /> en su rango,{' '}
                    <InlineMath math="|\mathbf u|" /> de 0 a 4.5·10⁻⁴ m/s (38.9 m/día), la misma escala fija de las rejillas de la versión ampliada (satura
                    junto al pozo y en la capa superior, así se marca la elipse del pozo), y una sola escala para{' '}
                    <InlineMath math="C_m" /> y las tres <InlineMath math="C_{{\rm im},r}" />, de 0 al máximo de las cuatro, para compararlas en magnitud. Flechas
                    sobre <InlineMath math="|\mathbf u|" />: rejilla de 40 × 13 puntos, largo fijo, solo la dirección de{' '}
                    <InlineMath math="\mathbf u=-K_z(\alpha^2\partial_xh,\partial_zh)" /> con α = 2. Entre dos cuadros guardados el campo se interpola linealmente
                    en el tiempo; el video avanza a 40 h por segundo (30 días en unos 18 s). Al ser un solo video, los seis paneles están sincronizados; ❚❚ lo
                    detiene y el deslizador lleva a cualquier instante.
                </p>
                <p>
                    La elipse del pozo es menor que en las rejillas de la versión ampliada porque allí el caudal es el de referencia, 0.3 m²/s
                    (experimento MC_malla_conos, <InlineMath math="z_p=-700" /> m, <InlineMath math="\Delta t=5" /> h), y aquí el control inicial de la
                    optimización, de 0.10 a 0.15 m²/s: con <InlineMath math="|\mathbf u|\approx Q/(2\pi r)" /> la zona con la misma velocidad es unas tres
                    veces más chica. Comprobado en los datos a t = 15 días (distancia con x/α): aquí, con Q = 0.10 m²/s, <InlineMath math="|\mathbf u|" /> ≈ 18,
                    10 y 9 m/día a 50, 100 y 200 m del pozo y un abatimiento de 0.17 m; en la ampliada, 59, 34 y 21 m/día y 0.84 m.
                </p>
                <p>
                    Lectura: el flujo da <InlineMath math="h" /> y <InlineMath math="\mathbf u" />; el transporte por bloques, <InlineMath math="C_m" /> y las
                    inmóviles. La pluma sale de la fuente (○), la arrastra <InlineMath math="\mathbf u" /> hacia el pozo y las inmóviles la siguen con un retraso
                    de horas (<InlineMath math="\tau_r" /> = 4.2, 5.6 y 13.9 h), más atenuada cuanto más lenta es la región.
                </p>
            </Notas>
        </SlideLayout>
    );
}
