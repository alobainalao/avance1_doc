import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Cita } from '../slides-avance3/ui.jsx';
import { POLIGONO, POZO, FUENTE, X, Z } from '../slides-avance3/escena.jsx';
import { ESQ } from '../slides-avance3/esquema.js';
import { usePublica } from '../slides-avance3/version.jsx';
import { INFO } from './mallaConosEje.js';
import { BLOQUE } from './optimoBloque.js';

// Dominio, física y discretización (versión simplificada; reorganiza slides-avance3/A3S02.jsx). Revisión del 28-nov-2026:
// la figura es la protagonista; toda la geometría va rotulada alrededor de ella (cotas, cotas de fondo, pozo, recorrido de
// z_p, fuente), sin recuadros encima del dominio; debajo, solo lo indispensable de la física y de la discretización.
// Valores de config/nitrato_vscale_malla_eje_g1_prom_h2.json (la configuración de la optimización: carga en P2) y de
// fenicsx/adjoint.py (Euler implícito, LU); pozo en z_p⁰ de la corrida principal.
const AGUA = 'var(--a3-agua)', PLUMA = 'var(--a3-pluma)';
const M = (t) => <InlineMath math={t} />;
const miles = (n) => n.toLocaleString('en-US').replace(/,/g, ' ');   // espacio que no corta la cifra
const zp0 = Math.round(BLOQUE.zp0);

const fisica = [
    ['Procesos', <>flujo transitorio con almacenamiento; advección, dispersión e intercambio con tres regiones inmóviles (MRMT)</>],
    ['Medio', <>{M('\\phi\\in[0.03,\\,0.95]')} por estratos <Cita k="DanielRivas" />; {M('K_z(\\phi)')} de Kozeny–Carman <Cita k="Kozeny-Carman" />, {M('K_x=4K_z')}</>],
    ['Controles', <>caudal {M('Q(t)')} [m²/s] y profundidad {M('z_p')} [m] del pozo</>],
];
const discretizacion = [
    ['Espacio', <>elementos finitos de Galerkin, {M('h')} y {M('C_m')} en P2: {miles(INFO.n_dominio)} nodos, {miles(INFO.n_triangulos)} triángulos</>],
    ['Tiempo', <>Euler implícito, {M('\\Delta t=10')} h, {M('T=30')} días (72 pasos)</>],
    ['MRMT', <>esquema por bloques: las inmóviles se eliminan con el complemento de Schur</>],
];

const Tabla = ({ titulo, filas }) => (
    <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: '0 0 3px', fontSize: 'var(--a3-fs-seccion)', color: 'var(--sl-accent)' }}>{titulo}</p>
        <table style={{ width: '100%', borderCollapse: 'collapse', borderTop: '2px solid var(--sl-text)', borderBottom: '2px solid var(--sl-text)' }}>
            <tbody>
                {filas.map(([n, v], i) => (
                    <tr key={i} style={{ borderTop: i ? '1px solid var(--a3-filete)' : 'none' }}>
                        <td style={{ padding: '3px 10px 3px 0', color: 'var(--sl-muted)', fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-nota)', whiteSpace: 'nowrap', verticalAlign: 'top' }}>{n}</td>
                        <td style={{ padding: '3px 0', color: 'var(--sl-text)', fontSize: 'var(--a3-fs-cuerpo)', lineHeight: 1.25 }}>{v}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

// Cota con flechas en los extremos (coordenadas de escena) y su rótulo centrado.
function Cota({ x1, y1, x2, y2, texto, etq, vertical }) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return (
        <g>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--sl-muted)" strokeWidth="1.2" markerStart="url(#r03-fl)" markerEnd="url(#r03-fl)" />
            {vertical
                ? <text x={mx - 8} y={my} textAnchor="middle" transform={`rotate(-90 ${mx - 8} ${my})`} style={{ ...etq, fill: 'var(--sl-text)' }}>{texto}</text>
                : <text x={mx} y={my - 7} textAnchor="middle" style={{ ...etq, fill: 'var(--sl-text)' }}>{texto}</text>}
        </g>
    );
}

// Subíndice en SVG: «z» + «p» pequeño.
const Sub = ({ s }) => <><tspan dy="4" fontSize="11">{s}</tspan><tspan dy="-4" /></>;

export default function A3R03({ theme = 'dark' }) {
    const pub = usePublica();
    const etq = { fontFamily: 'var(--a3-sans)', fontSize: pub ? 18 : 16, fill: 'var(--sl-muted)' };
    const xp = X(POZO.x), xf = X(FUENTE.x), zf = Z(FUENTE.z);
    return (
        <SlideLayout title="Dominio, física y discretización" theme={theme} justify="flex-start">
            <svg viewBox="-70 -48 1140 378" style={{ width: '100%', display: 'block', margin: '0 auto' }}>
                <defs>
                    <clipPath id="r03-clip"><polygon points={POLIGONO} /></clipPath>
                    <marker id="r03-fl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                        <path d="M0,1 L9,5 L0,9" fill="none" stroke="var(--sl-muted)" strokeWidth="1.5" />
                    </marker>
                </defs>
                {/* porosidad por estratos */}
                <g clipPath="url(#r03-clip)">
                    {ESQ.phi.bandas.map((d, i) => <path key={i} d={d} fill={AGUA} fillOpacity={0.05 + 0.13 * i} />)}
                </g>
                <polygon points={POLIGONO} fill="none" stroke="var(--sl-text)" strokeWidth="1.6" />
                {/* fronteras */}
                <line x1={1000} y1={0} x2={1000} y2={Z(-768.5)} stroke={AGUA} strokeWidth="5" />
                <line x1={0} y1={0} x2={0} y2={Z(-2690.5)} stroke={PLUMA} strokeWidth="5" />
                <text x={990} y={Z(-280)} textAnchor="end" style={{ ...etq, fill: AGUA }}>Γ<Sub s="in" />: entrada</text>
                <text x={12} y={Z(-2150)} style={{ ...etq, fill: PLUMA }}>Γ<Sub s="out" />: salida libre</text>
                <text x={640} y={Z(-1950)} style={etq}>Γ<Sub s="wall" />: fondo y superficie, sin flujo</text>
                {/* cotas: ancho, espesores y cotas de la superficie y los fondos */}
                <Cota x1={0} y1={-18} x2={1000} y2={-18} texto="9 939 m (SO → NE)" etq={etq} />
                <Cota x1={-28} y1={0} x2={-28} y2={Z(-2690.5)} texto="2 941 m" etq={etq} vertical />
                <Cota x1={1030} y1={0} x2={1030} y2={Z(-768.5)} texto="1 019 m" etq={etq} vertical />
                <text x={996} y={-25} textAnchor="end" style={{ ...etq, fill: 'var(--sl-text)' }}>superficie <tspan fontStyle="italic">z</tspan> = 250.5 m</text>
                <text x={4} y={Z(-2690.5) + 22} style={{ ...etq, fill: 'var(--sl-text)' }}>fondo SO: <tspan fontStyle="italic">z</tspan> = −2 690.5 m</text>
                <text x={996} y={Z(-768.5) + 22} textAnchor="end" style={{ ...etq, fill: 'var(--sl-text)' }}>fondo NE: <tspan fontStyle="italic">z</tspan> = −768.5 m</text>
                {/* pozo: abscisa, recorrido admisible de z_p y profundidad inicial */}
                <text x={xp} y={-5} textAnchor="middle" style={{ ...etq, fill: AGUA }}>pozo, <tspan fontStyle="italic">x</tspan><Sub s="p" /> = 3 700 m</text>
                <line x1={xp + 14} y1={Z(-200)} x2={xp + 14} y2={Z(-1400)} stroke={AGUA} strokeWidth="1.4" strokeDasharray="4 3" />
                <line x1={xp + 9} y1={Z(-200)} x2={xp + 19} y2={Z(-200)} stroke={AGUA} strokeWidth="1.4" />
                <line x1={xp + 9} y1={Z(-1400)} x2={xp + 19} y2={Z(-1400)} stroke={AGUA} strokeWidth="1.4" />
                <text x={xp + 24} y={Z(-200) + 5} style={{ ...etq, fill: AGUA }}><tspan fontStyle="italic">z</tspan><Sub s="p" /> ∈ [−1 400, −200] m</text>
                <text x={xp + 24} y={Z(-1400) + 5} style={{ ...etq, fill: AGUA }}>−1 400 m</text>
                <line x1={xp} y1={0} x2={xp} y2={Z(zp0)} stroke={AGUA} strokeWidth="4" />
                <circle cx={xp} cy={Z(zp0)} r="7" fill={AGUA} />
                <text x={xp + 24} y={Z(zp0) + 6} style={{ ...etq, fill: 'var(--sl-text)' }}>pozo inicial, <tspan fontStyle="italic">z</tspan><Sub s="p" />⁰ = {String(zp0).replace('-', '−')} m</text>
                {/* fuente */}
                <circle cx={xf} cy={zf} r="7" fill={PLUMA} />
                <text x={xf - 12} y={zf + 27} textAnchor="end" style={{ ...etq, fill: PLUMA }}>fuente de nitrato (9 116, 109) m</text>
                {/* leyenda de φ */}
                <text x={700} y={Z(-1350)} style={etq}>porosidad φ por estratos</text>
                {[0, 1, 2, 3, 4].map(i => <rect key={i} x={700 + 40 * i} y={Z(-1350) + 8} width={40} height={14} fill={AGUA} fillOpacity={0.05 + 0.13 * i} stroke="var(--sl-muted)" strokeWidth="0.5" />)}
                {[0, 0.4, 0.8].map((v, i) => <text key={v} x={700 + 80 * i} y={Z(-1350) + 40} textAnchor="middle" style={{ ...etq, fontSize: pub ? 16 : 13 }}>{v}</text>)}
                <text x={900} y={Z(-1350) + 40} textAnchor="end" style={{ ...etq, fontSize: pub ? 16 : 13 }}>1</text>
                <text className="a3-completa" x={500} y={322} textAnchor="middle" style={{ ...etq, fontSize: 13 }}>sin exageración vertical</text>
            </svg>
            <div style={{ display: 'flex', gap: 40, marginTop: 4 }}>
                <Tabla titulo="Física" filas={fisica} />
                <Tabla titulo="Discretización" filas={discretizacion} />
            </div>
        </SlideLayout>
    );
}
