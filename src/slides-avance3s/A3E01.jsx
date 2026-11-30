import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq } from '../slides-avance3/ui.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { UAD } from './validacionBloque.js';

// Estudio (solo en la versión de estudio, apéndice al final; pedido del usuario del 30-nov-2026: «en la versión para mí explica
// bien en 19 las 146 cotas, 144 del tanque y 70 del ciclo»). Las tres familias de U_ad con su fórmula, su cuenta, qué impone y
// qué pasa con ellas en el óptimo de R1. Datos: UAD de codigo/scripts/exportar_simplificada.py validacion (funtions/water_supply.py:
// pump_upper_bounds, supply_constraint, pump_duty_constraint, con la configuración de la serie 34) y el último iterado de R1.
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', VALIDO = 'var(--a3-valido)';
const N = UAD.Qbar.length;
const TOL_Q = 1e-4, TOL_S = 1;
const activasQ = UAD.Q.filter((q, i) => UAD.Qbar[i] - q < TOL_Q).length;
const ceroQ = UAD.Q.filter(q => q < TOL_Q).length;
const activasS0 = UAD.S.filter(s => s < TOL_S).length, activasSmax = UAD.S.filter(s => UAD.Smax - s < TOL_S).length;
const activasC = UAD.ciclo.filter(v => UAD.cota_ciclo - v < 1e-4).length;
const fd = UAD.ton / (UAD.ton + UAD.toff);

// gráfica de barras/puntos por paso: y de 0 a ymax; cotas como líneas
function Serie({ barras, puntos, activos, lineas = [], ymax, etiqueta, n = N }) {
    const W = 560, H = 132, L = 52, R = 10, T = 8, B = 24;
    const bw = (W - L - R) / n;
    const sx = i => L + bw * (i + 0.5);
    const sy = v => T + (H - T - B) * (1 - v / ymax);
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 13, fill: 'var(--sl-muted)' };
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
            <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--sl-text)" />
            <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--sl-text)" />
            {[0, ymax / 2, ymax].map(v => <text key={v} x={L - 6} y={sy(v) + 4} textAnchor="end" style={eje}>{+v.toPrecision(3)}</text>)}
            {[1, 24, 48, n].map(i => <text key={i} x={sx(i - 1)} y={H - 6} textAnchor="middle" style={eje}>{i}</text>)}
            <text x={W - R} y={T + 10} textAnchor="end" style={eje}>{etiqueta}</text>
            {barras && barras.map((v, i) => <rect key={i} x={sx(i) - bw * 0.4} y={sy(v)} width={bw * 0.8} height={sy(0) - sy(v)} fill={AGUA} fillOpacity="0.25" />)}
            {lineas.map(l => (
                <g key={l.t}>
                    <line x1={L} x2={W - R} y1={sy(l.v)} y2={sy(l.v)} stroke={l.c} strokeWidth="1.6" strokeDasharray="6 4" />
                    <text x={L + 6} y={sy(l.v) - 4} style={{ ...eje, fill: l.c }}>{l.t}</text>
                </g>
            ))}
            {puntos && <polyline points={puntos.map((v, i) => `${sx(i)},${sy(v)}`).join(' ')} fill="none" stroke="var(--sl-text)" strokeWidth="1.2" strokeOpacity="0.5" />}
            {puntos && puntos.map((v, i) => <circle key={i} cx={sx(i)} cy={sy(v)} r={activos && activos[i] ? 3.6 : 2.4}
                                                    fill={activos && activos[i] ? PLUMA : 'var(--sl-text)'} />)}
        </svg>
    );
}

// patrón de la matriz (filas × 72 columnas): triangular inferior (tanque) o banda de W (ciclo)
function Patron({ tipo }) {
    const S = 70, filas = tipo === 'tanque' ? N : N - UAD.W + 1, h = S * filas / N, k = Math.max(8, UAD.W / N * S);   // banda ensanchada para verla
    const pts = tipo === 'tanque' ? `0,0 ${S / N},0 ${S},${h} 0,${h}` : `0,0 ${k},0 ${S},${h} ${S - k},${h}`;
    return (
        <svg viewBox={`-2 -2 ${S + 4} ${S + 4}`} style={{ width: 62, flex: 'none' }}>
            <rect x="0" y="0" width={S} height={h} fill="none" stroke="var(--sl-muted)" strokeWidth="0.8" />
            <polygon points={pts} fill={AGUA} fillOpacity="0.55" />
        </svg>
    );
}

const Familia = ({ titulo, cuenta, eq, patron, texto, grafica }) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 540px', columnGap: 22, alignItems: 'center', borderTop: '1px solid var(--a3-filete)', padding: '4px 0' }}>
        <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', fontWeight: 600, color: 'var(--sl-text)' }}>
                {titulo} <span style={{ color: AGUA }}>{cuenta}</span>
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0, '--a3-fs-ec-compacta': '21px' }}><Eq math={eq} compacta /></div>
                {patron}
            </div>
            <p style={{ margin: 0, fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)', lineHeight: 1.3 }}>{texto}</p>
        </div>
        {grafica}
    </div>
);

export default function A3E01({ theme = 'dark' }) {
    const ej = { d1: UAD.d[0], qmin: (UAD.d[0] - UAD.S0) / UAD.VsDt, qmax: (UAD.Smax - UAD.S0 + UAD.d[0]) / UAD.VsDt };
    return (
        <SlideLayout title="Estudio · Las 360 desigualdades de 𝒰ad, una por una" theme={theme} justify="flex-start">
            <Familia titulo="Cotas de cada control" cuenta={`2 × 72 + 2 = 146`}
                     eq={String.raw`0\le Q_n\le\overline Q_n=Q_{\max}\,a_n\ \ (n=1,\dots,72),\qquad z_{\min}\le z_p\le z_{\max}`}
                     texto={<><InlineMath math="a_n" />: disponibilidad horaria de la bomba promediada en el paso (0.3–0.4 de noche, 1 de 6 a 21 h), así que{' '}
                         <InlineMath math="\overline Q_n" /> va de {Math.min(...UAD.Qbar)} a {UAD.Qmax} m²/s; <InlineMath math="z_p\in[" />{UAD.zmin}, {UAD.zmax}] m.
                         Cada control tiene su cota inferior y superior. En el óptimo de R1: {activasQ} caudales en su <InlineMath math="\overline Q_n" /> (los
                         de los pasos nocturnos, con <InlineMath math="\overline Q_n" /> bajo), {ceroQ ? `${ceroQ} en 0` : 'ninguno en 0'}, <InlineMath math="z_p" /> = {UAD.zp.toFixed(1)} m
                         dentro.</>}
                     grafica={<Serie barras={UAD.Qbar} puntos={UAD.Q} activos={UAD.Q.map((q, i) => UAD.Qbar[i] - q < TOL_Q)} ymax={0.24}
                                     etiqueta="barras: Q̄ₙ · puntos: Qₙ de R1 [m²/s]" />} />
            <Familia titulo="Tanque en cada paso" cuenta={`2 × 72 = 144`} patron={<Patron tipo="tanque" />}
                     eq={String.raw`S_n=S_0+V_s\Delta t\textstyle\sum_{k\le n}Q_k-\sum_{k\le n}d_k,\quad 0\le S_n\le S_{\max}`}
                     texto={<><InlineMath math="V_s\Delta t" /> = {UAD.VsDt.toFixed(0)} m³ por cada m²/s durante un paso; <InlineMath math="d_n" /> de{' '}
                         {Math.min(...UAD.d).toFixed(0)} a {Math.max(...UAD.d).toFixed(0)} m³ por paso; <InlineMath math="S_0" /> = {UAD.S0},{' '}
                         <InlineMath math="S_{\max}" /> = {UAD.Smax} m³. <InlineMath math="S_n\ge0" />: se cubre la demanda; <InlineMath math="S_n\le S_{\max}" />: no se
                         desborda. La fila <InlineMath math="n" /> lleva <InlineMath math="Q_1,\dots,Q_n" /> (triangular inferior): acopla todos los pasos. Ejemplo,{' '}
                         <InlineMath math="n=1" />: <InlineMath math={`0\\le ${UAD.S0}+${UAD.VsDt.toFixed(1)}\\,Q_1-${ej.d1}\\le ${UAD.Smax}`} />, es decir{' '}
                         {ej.qmin.toFixed(3)} ≤ <InlineMath math="Q_1" /> ≤ {ej.qmax.toFixed(3)}. En R1: <InlineMath math="S_n=0" /> en {activasS0} pasos,{' '}
                         {activasSmax ? `${activasSmax} en S_max` : <>nunca cerca de <InlineMath math="S_{\max}" /> (máx {Math.max(...UAD.S).toFixed(0)} m³)</>}.</>}
                     grafica={<Serie puntos={UAD.S} activos={UAD.S.map(s => s < TOL_S)} ymax={600} lineas={[{ v: 0, t: 'S = 0', c: PLUMA }]}
                                     etiqueta="Sₙ de R1 [m³] (S_max = 2000, fuera de escala)" />} />
            <Familia titulo="Ciclo de la bomba en cada ventana" cuenta={`72 − ${UAD.W} + 1 = ${N - UAD.W + 1}`} patron={<Patron tipo="ciclo" />}
                     eq={String.raw`\textstyle\sum_{k=n}^{n+N_w-1}Q_k\le N_w f_d\,Q_{\max},\ \ N_w=\big\lceil\frac{${UAD.ton}+${UAD.toff}}{${UAD.dt_h}}\big\rceil=${UAD.W},\ f_d=\frac{${UAD.ton}}{${UAD.ton + UAD.toff}}`}
                     texto={<>En cualquier ventana de {UAD.W} pasos ({UAD.W * UAD.dt_h} h, más que un ciclo de {UAD.ton} h de trabajo y {UAD.toff} de descanso) lo bombeado
                         no pasa de {UAD.W}·{fd.toFixed(3)}·{UAD.Qmax} = {UAD.cota_ciclo} m²/s: la bomba no puede ir a <InlineMath math="Q_{\max}" /> más de{' '}
                         {UAD.ton}/{UAD.ton + UAD.toff} del tiempo. Una desigualdad por ventana: la primera empieza en el paso 1 y la última en el{' '}
                         {N - UAD.W + 1}. En R1 la suma máxima es {Math.max(...UAD.ciclo).toFixed(3)}: {activasC ? `${activasC} activas` : 'ninguna activa'}.</>}
                     grafica={<Serie puntos={UAD.ciclo} activos={UAD.ciclo.map(v => UAD.cota_ciclo - v < 1e-4)} ymax={0.6} n={N - UAD.W + 1}
                                     lineas={[{ v: UAD.cota_ciclo, t: `cota ${UAD.cota_ciclo}`, c: PLUMA }]} etiqueta="suma de cada ventana en R1 [m²/s]" />} />
            <p style={{ margin: '6px 0 0', padding: '4px 12px', borderLeft: `4px solid ${VALIDO}`, fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                146 + 144 + {N - UAD.W + 1} = {146 + 144 + N - UAD.W + 1} desigualdades lineales. En el óptimo de R1 están activas{' '}
                {activasQ + ceroQ + activasS0 + activasSmax + activasC}: {activasQ} cotas superiores de caudal y {activasS0} de tanque vacío
                {activasC ? ` y ${activasC} del ciclo` : ''}; el resto tiene holgura.
            </p>
            <Notas titulo="Cómo se construyen en el código">
                <p>
                    <code>funtions/water_supply.py</code>: <code>pump_upper_bounds</code> da <InlineMath math="\overline Q_n=Q_{\max}a_n" /> con el perfil
                    horario <code>_PUMP_AVAIL</code> promediado en las horas de cada paso (<code>profile_step_mean</code>); <code>supply_constraint</code> da la
                    matriz <InlineMath math="A=V_s\Delta t\,L" /> (<InlineMath math="L" /> triangular inferior de unos) con cotas{' '}
                    <InlineMath math="-\mathbf b" /> y <InlineMath math="S_{\max}-\mathbf b" />, <InlineMath math="b_n=S_0-\sum_{k\le n}d_k" />;{' '}
                    <code>pump_duty_constraint</code> da la matriz de banda (tres unos por fila) con cota superior <InlineMath math="Wf_dQ_{\max}" /> y cota
                    inferior 0. La columna de <InlineMath math="z_p" /> es cero en las dos matrices: ni el tanque ni la bomba dependen de la profundidad.
                </p>
                <p>
                    Por qué importan las del tanque: son las únicas que mezclan pasos lejanos. Cambiar <InlineMath math="Q_k" /> mueve{' '}
                    <InlineMath math="S_k,S_{k+1},\dots,S_{72}" />; proyectar un punto sobre <InlineMath math="\mathcal U_{ad}" /> exige resolver un problema
                    cuadrático con esas 144 filas acopladas (lámina 19), y por eso el método evita proyectar.
                </p>
                <p>
                    Lectura del óptimo (comprobada en los datos): los caudales que tocan su tope son los de los pasos con horas nocturnas, donde{' '}
                    <InlineMath math="\overline Q_n" /> es bajo (0.102 a 0.143 m²/s); el tanque se vacía en {activasS0} pasos, todos al final de un pico de
                    demanda (<InlineMath math="d_n" /> de 569 a 590 m³; el paso siguiente pide 166 a 358 m³), así que se usa entero para cubrir cada pico y se
                    rellena después. Una interpretación: como el costo de bombeo crece como <InlineMath math="Q^2" />, conviene repartir el bombeo y no guardar
                    agua de más. El ciclo nunca limita porque los caudales óptimos (de {Math.min(...UAD.Q).toFixed(3)} a {Math.max(...UAD.Q).toFixed(3)} m²/s)
                    quedan lejos de <InlineMath math="Q_{\max}" /> = {UAD.Qmax}.
                </p>
            </Notas>
        </SlideLayout>
    );
}
