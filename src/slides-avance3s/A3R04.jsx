import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import EqCard from '../layouts-v2/EqCard.jsx';
import { Eq, Cita, RefEc } from '../slides-avance3/ui.jsx';
import { resalteAlm } from '../slides-avance3/A3N02.jsx';
import { Notas } from '../slides-avance3/version.jsx';

// Modelo MRMT que se resuelve (versión simplificada): las ecuaciones (1) de flujo y (5) MRMT de slides-avance3/A3N02 y
// A3N07, sin el camino que llevó a ellas (cancelación de fC). Revisión del 28-nov-2026: las ecuaciones son las
// protagonistas; debajo, solo las definiciones imprescindibles para leerlas (el resto, en las notas). Tesis
// ChaptersR/CapI_ADR.tex (flujo, eq. de Darcy) y CapII_MRMT.tex (sistema MRMT, ec. 67–133); parámetros de
// config/nitrato_vscale_malla_eje_g1_prom_h2.json: N_r = 3, η_r = beta = (0.15, 0.10, 0.05), D_eff = (10, 5, 1)·10⁻¹⁰ m²/s,
// L = 0.01 m, R = 1 ⇒ α_r = D_eff/(η_r R L²) = (6.67, 5.00, 2.00)·10⁻⁵ s⁻¹, τ_r = 1/α_r = (4.2, 5.6, 13.9) h. En MRMT el
// decaimiento λ_d se anula (fenicsx/forward.py).
const verde = '#2E7D4F';
const eqFlujo = String.raw`S_s\,\partial_t h-\nabla\!\cdot(\mathbf K\nabla h)=-Q(t)\,g_\varepsilon(\cdot\,;z_p),\qquad \mathbf u=-\mathbf K\nabla h`;
const eqMRMT = String.raw`\begin{aligned}
&\phi R\,\partial_t C_m+\mathbf u\!\cdot\!\nabla C_m-\nabla\!\cdot(D\nabla C_m)+\sum_{r=1}^{3}\lambda_r\,(C_m-C_{{\rm im},r})\;${resalteAlm('C_m')}=W_+\\[2pt]
&\phi_{{\rm im},r}R\,\partial_t C_{{\rm im},r}=\lambda_r\,(C_m-C_{{\rm im},r}),\qquad r=1,2,3
\end{aligned}`;

const M = (t) => <InlineMath math={t} />;
// solo lo que hace falta para leer las ecuaciones; el resto (valores, núcleo del pozo, S_s) está en las notas
const simbolos = [
    [M('h,\\ \\mathbf u'), 'carga [m] y velocidad de Darcy'],
    [M('C_m'), 'concentración móvil: la que llega al pozo'],
    [M('C_{{\\rm im},r}'), 'concentración de la región inmóvil r'],
    [M('\\lambda_r'), <>tasa de intercambio ({M('\\tau_r')} = 4.2, 5.6 y 13.9 h)</>],
    [M('Q(t),\\ z_p'), 'controles: caudal y profundidad del pozo'],
];

export default function A3R04({ theme = 'dark' }) {
    return (
        <SlideLayout title="Modelo MRMT: el sistema que se resuelve" theme={theme} justify="flex-start">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, minHeight: 0 }}>
                <EqCard title={<>Flujo: balance de agua y ley de Darcy<span className="a3-completa"> <Cita k="bear1972dynamics" /></span></>}>
                    <Eq math={eqFlujo} id="flujo" />
                </EqCard>
                <EqCard title={<>Transporte multitasa: una región móvil y tres inmóviles <Cita k="haggerty1995multirate" /></>}>
                    <Eq math={eqMRMT} id="mrmt" />
                </EqCard>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 36px', borderTop: '1px solid var(--a3-filete)', paddingTop: 10 }}>
                    {simbolos.map(([s, d], i) => (
                        <span key={i} style={{ fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', whiteSpace: 'nowrap' }}>
                            {s} <span style={{ color: 'var(--sl-muted)', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)' }}>{d}</span>
                        </span>
                    ))}
                </div>
                <p style={{ margin: 0, fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.4 }}>
                    El flujo da <InlineMath math="\mathbf u" /> y <InlineMath math="\partial_t h" />; con ellos el transporte mueve el nitrato. Cada región
                    inmóvil es una EDO en cada punto: retiene nitrato y lo devuelve con retraso.
                    <span className="a3-completa"> Resaltado, el almacenamiento <InlineMath math={String.raw`\textcolor{${verde}}{-S_s\partial_t h\,C_m}`} />.</span>
                </p>
            </div>
            <Notas titulo="Modelo MRMT: detalle">
                <p>
                    <RefEc id="flujo" /> es el balance de agua con almacenamiento y la ley de Darcy; <InlineMath math="g_\varepsilon" /> es un núcleo
                    gaussiano de masa 1 centrado en el pozo (<InlineMath math="\varepsilon=r_{\rm pozo}/3\approx6.7" /> m), así que{' '}
                    <InlineMath math="Q(t)" /> [m²/s] es el caudal por unidad de espesor del corte. <InlineMath math="S_s=\phi" /> [1/m] es una
                    elección numérica provisional, mucho mayor que los valores típicos de campo.
                </p>
                <p>
                    <RefEc id="mrmt" />: el intercambio <InlineMath math="\lambda_r(C_m-C_{{\rm im},r})" /> no contiene <InlineMath math="\mathbf u" />;
                    sumando las ecuaciones se ve que conserva la masa total. Con <InlineMath math="\lambda_r=\phi D_{{\rm eff},r}/L^2" /> y{' '}
                    <InlineMath math="\phi_{{\rm im},r}=\eta_r\phi" />, la tasa <InlineMath math="\alpha_r=1/\tau_r=D_{{\rm eff},r}/(\eta_rRL^2)" /> no depende
                    de <InlineMath math="\phi" />: <InlineMath math="D_{\rm eff}=(10,5,1)\cdot10^{-10}" /> m²/s, <InlineMath math="L=0.01" /> m,{' '}
                    <InlineMath math="\eta_r=0.15,\,0.10,\,0.05" /> (las capacidades inmóviles suman 0.3 de la móvil) y <InlineMath math="R=1" />.
                </p>
                <p>
                    <InlineMath math="D" /> es el tensor de dispersión con <InlineMath math="\alpha_L=10" /> m y <InlineMath math="\alpha_T=1" /> m;{' '}
                    <InlineMath math="W_+" /> la fuente de nitrato; la pluma inicial está en <InlineMath math="C_m" /> y{' '}
                    <InlineMath math="C_{{\rm im},r}(0)=0" />. El término resaltado es lo que queda de <InlineMath math="C\,\nabla\!\cdot\mathbf u" /> al
                    escribir el transporte en forma no conservativa con <InlineMath math="\nabla\!\cdot\mathbf u=f-S_s\partial_th" />: la variación de la
                    carga entra en la ecuación móvil. En el modelo MRMT el decaimiento se anula. El pozo no es un sumidero de soluto: el nitrato sale
                    porque <InlineMath math="\mathbf u" /> converge hacia él. Condiciones de frontera en la lámina siguiente.
                </p>
            </Notas>
        </SlideLayout>
    );
}

A3R04.ecuaciones = ['flujo', 'mrmt'];
