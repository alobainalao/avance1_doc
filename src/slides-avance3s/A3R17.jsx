import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { SERIE33 } from './serie33.js';
import { BLOQUE } from './optimoBloque.js';

// Tres modelos y dos pruebas de consistencia (pedido del usuario del 29-nov-2026): ADR, MRMT semi y MRMT bloque de la serie 33
// (carga en P1; serie33.js de codigo/scripts/exportar_simplificada_js.py), cada uno con la corrida principal desde z_p⁰ = −600 m,
// la reanudación desde su iteración 25 (sin el estado del optimizador: se reinicia desde ese punto) y el arranque desde −200 m.
// Se pararon a mano o por la parada práctica de entonces, sin χ < 10⁻⁴: son preliminares y así se rotulan. El cuarto panel es la
// serie 34 del modelo por bloques (carga en P2, BLOQUE.historia y BLOQUE.consistencia): R1 convergida, R2 reanudación exacta
// desde la 25 y R3 desde −200 m. Por panel, z_p frente a la iteración acumulada.
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)', VALIDO = 'var(--a3-valido)';
const ESTILO = {
    principal: { c: AGUA, t: undefined, n: 'principal (−600 m)' },
    reinicio25: { c: PLUMA, t: '7 4', n: 'reanudación desde la iteración 25' },
    zp200: { c: VALIDO, t: '2 4', n: 'arranque desde −200 m' },
};
const CONS = BLOQUE.consistencia || {};
const PANELES = [
    { t: 'ADR', sub: 'serie 33, carga en P1 · preliminar', d: SERIE33.adr },
    { t: 'MRMT semi', sub: 'serie 33, carga en P1 · preliminar', d: SERIE33.mrmt_semi },
    { t: 'MRMT bloque', sub: 'serie 33, carga en P1 · preliminar', d: SERIE33.mrmt_block },
    { t: 'MRMT bloque', sub: 'serie 34, carga en P2 · convergida (χ < 10⁻⁴)', s34: true,
      d: { principal: { historia: BLOQUE.historia }, reinicio25: CONS.reanudacion ? { historia: CONS.reanudacion.historia } : null,
           zp200: CONS.zp200 ? { historia: CONS.zp200.historia } : null } },
];
const ult = h => h[h.length - 1];
const fz = z => z.toFixed(1).replace('-', '−');

function Panel({ p }) {
    const W = 600, H = 232, L = 64, R = 14, T = 12, B = 40;
    const corr = Object.entries(p.d).filter(([, v]) => v && v.historia && v.historia.length);
    const xmax = Math.max(...corr.map(([, v]) => ult(v.historia)[0]));
    const sx = i => L + (W - L - R) * (i - 1) / Math.max(1, xmax - 1);
    const z0 = -620, z1 = -180, sy = z => T + (H - T - B) * (z1 - z) / (z1 - z0);
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 15, fill: 'var(--sl-muted)' };
    const paso = xmax > 120 ? 50 : 25;
    return (
        <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)', fontWeight: 600 }}>
                {p.t} <span style={{ fontWeight: 400, color: p.s34 ? VALIDO : 'var(--sl-muted)', fontSize: '0.85em' }}>· {p.sub}</span>
            </p>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
                {[-600, -500, -400, -300, -200].map(z => (
                    <g key={z}>
                        <line x1={L} x2={W - R} y1={sy(z)} y2={sy(z)} stroke="var(--a3-filete)" strokeWidth="0.7" />
                        <text x={L - 8} y={sy(z) + 5} textAnchor="end" style={eje}>{fz(z).replace('.0', '')}</text>
                    </g>
                ))}
                {Array.from({ length: Math.floor(xmax / paso) + 1 }, (_, k) => k * paso).filter(i => i >= 1 || i === 0).map(i => (
                    <text key={i} x={sx(Math.max(1, i))} y={H - B + 20} textAnchor="middle" style={eje}>{Math.max(1, i)}</text>
                ))}
                <text x={W - R} y={H - 4} textAnchor="end" style={eje}>iteración</text>
                <text x={L + 4} y={T + 12} style={eje}>z_p [m]</text>
                <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--sl-text)" />
                <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--sl-text)" />
                {corr.map(([k, v]) => (
                    <polyline key={k} points={v.historia.map(r => `${sx(r[0]).toFixed(1)},${sy(Math.max(z0, Math.min(z1, r[3]))).toFixed(1)}`).join(' ')}
                              fill="none" stroke={ESTILO[k].c} strokeWidth={k === 'principal' ? 2.6 : 2.2} strokeDasharray={ESTILO[k].t} />
                ))}
            </svg>
            <p style={{ margin: '-2px 0 0', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)', lineHeight: 1.3 }}>
                {corr.map(([k, v], i) => {
                    const u = ult(v.historia);
                    return <span key={k}>{i ? ' · ' : ''}<span style={{ color: ESTILO[k].c, fontWeight: 600 }}>{fz(u[3])} m</span> (Ĵ {u[1].toFixed(4)}, χ {u[2].toExponential(0)})</span>;
                })}
            </p>
        </div>
    );
}

export default function A3R17({ theme = 'dark' }) {
    const dz = m => { const v = Object.values(SERIE33[m]).map(c => ult(c.historia)[3]); return Math.max(...v) - Math.min(...v); };
    const r1 = ult(BLOQUE.historia), r3 = CONS.zp200 ? CONS.zp200 : null;
    return (
        <SlideLayout title="Tres modelos: ¿llegan al mismo óptimo?" theme={theme} justify="flex-start">
            <div style={{ display: 'flex', gap: 22, alignItems: 'center', margin: '0 0 6px', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', color: 'var(--sl-muted)' }}>
                {Object.entries(ESTILO).map(([k, e]) => (
                    <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <svg width="40" height="10"><line x1="0" x2="40" y1="5" y2="5" stroke={e.c} strokeWidth="2.6" strokeDasharray={e.t} /></svg>{e.n}
                    </span>
                ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 34px' }}>
                {PANELES.map((p, i) => <Panel key={i} p={p} />)}
            </div>
            <p style={{ margin: '8px 0 0', padding: '6px 14px', borderLeft: '5px solid var(--a3-valido)', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                Serie 33: en ADR las tres corridas terminan a {dz('adr').toFixed(1)} m; en MRMT semi y bloque, a {dz('mrmt_semi').toFixed(0)} y{' '}
                {dz('mrmt_block').toFixed(0)} m. Con la carga en P2 y la reanudación exacta (serie 34): R2 repite R1 y R3 termina a{' '}
                {r3 ? Math.abs(r1[3] - r3.zp).toFixed(1) : '—'} m.
            </p>
            <Notas titulo="Qué se probó en cada serie y por qué difieren">
                <p>
                    Las tres corridas de cada modelo responden a dos preguntas. <b>Consistencia</b>: si se reanuda desde la iteración 25 de la
                    principal, ¿se repite el resto de la trayectoria? <b>Unicidad práctica</b>: si se arranca desde otra profundidad (−200 m en
                    lugar de −600 m, mismos caudales), ¿se llega al mismo óptimo?
                </p>
                <p>
                    Serie 33 (carga en P1, configuración nitrato_vscale_malla_eje_g1_prom): las corridas se pararon a mano, o por la parada práctica
                    de entonces (χ ≤ 3·10⁻³ tras muchas iteraciones), sin llegar a χ &lt; 10⁻⁴; sus valores son preliminares. La reanudación de esa serie
                    no restauraba el estado del optimizador (matriz BFGS, μ, radio, penalización): reiniciaba trust-constr desde el punto de la
                    iteración 25, así que no tenía por qué repetir la trayectoria. Además, con la carga en P1 la velocidad es constante por triángulo
                    y <InlineMath math="\hat J(z_p)" /> ondula con período de ~1.2 m (la malla del eje es de 1 m): cada corrida podía quedarse en un
                    mínimo de malla distinto. En ADR las tres terminan juntas; en los dos modelos MRMT, con hasta unos 10 m de diferencia.
                </p>
                <p>
                    Serie 34 (carga en P2, solo el modelo por bloques): la ondulación de <InlineMath math="\hat J(z_p)" /> baja 11 veces, la
                    reanudación restaura el estado completo del optimizador y se para solo por <InlineMath math="\chi<10^{-4}" />. R2 coincide con R1
                    bit a bit (diferencia 0 en todos los iterados comunes) y R3, desde −200 m, termina a{' '}
                    {r3 ? Math.abs(r1[3] - r3.zp).toFixed(2) : '—'} m de R1 con <InlineMath math="\hat J" /> a{' '}
                    {r3 ? (100 * Math.abs(r1[1] - r3.J) / r3.J).toFixed(4) : '—'} %. Los valores de <InlineMath math="\hat J" /> de una serie y otra no se
                    comparan entre sí: la discretización de la carga es distinta.
                </p>
                <p>
                    Datos: serie 33, <code>data/output/optimizacion_nitrato_vscale_malla_eje_g1_prom/&lt;modelo&gt;[_reinicio25|_zp200][_sigue]_progreso.jsonl</code>{' '}
                    (cada corrida unida a sus continuaciones; en el modelo por bloques, la principal sigue en <code>_sigue2</code>); serie 34,{' '}
                    <code>optimizacion_nitrato_vscale_malla_eje_g1_prom_h2/mrmt_block_r1|r2|r3</code> con sus continuaciones.
                </p>
            </Notas>
        </SlideLayout>
    );
}
