import React from 'react';
import { InlineMath } from 'react-katex';
import SlideLayout from '../layouts-v2/SlideLayout.jsx';
import { Eq, Cita } from '../slides-avance3/ui.jsx';
import { Notas } from '../slides-avance3/version.jsx';
import { BLOQUE } from './optimoBloque.js';

// Costo del gradiente (versión simplificada). Revisión del 28-nov-2026: solo la comparación de costo, sin la gráfica de
// sensibilidades; cada procedimiento con su ecuación, su conteo y una tira de resoluciones de EDP para que la diferencia se
// vea de un vistazo. Conteo según fenicsx/adjoint.py: diferencias hacia adelante, 73 resoluciones del estado además de
// Ĵ(u) (146 centradas; no están en el optimizador, solo en las pruebas); adjunto, estado + adjunto = 2 por punto evaluado
// desde la caché del directo (27-nov-2026; antes el gradiente volvía a resolver el estado y eran 3).
const NQ = BLOQUE.Q.length, NU = NQ + 1;
const eqFD = String.raw`\frac{\partial\hat J}{\partial u_i}\approx\frac{\hat J(u+\delta\,e_i)-\hat J(u)}{\delta},\qquad i=1,\dots,${NU}`;
const eqAdj = String.raw`\nabla\hat J(u)=\frac{\partial J}{\partial u}+\Big(\frac{\partial R}{\partial u}\Big)^{\!\top}\psi,\qquad \Big(\frac{\partial R}{\partial y}\Big)^{\!\top}\psi=-\frac{\partial J}{\partial y}`;

// Tira de resoluciones de EDP: un cuadrado por resolución (73 del estado, o estado + adjunto).
function Tira({ n, color, etiquetas }) {
    const W = 600, cols = Math.min(n, 37), filas = Math.ceil(n / cols), w = Math.min(44, (W - 2 * (cols - 1)) / cols), g = n > 2 ? 2 : 24;
    const ancho = n > 2 ? w : 150, alto = n > 2 ? w : 54;
    return (
        <svg viewBox={`0 0 ${W} ${filas * (alto + g) + 20}`} style={{ width: '100%', display: 'block' }}>
            {Array.from({ length: n }, (_, k) => {
                const x = (k % cols) * (ancho + g), y = Math.floor(k / cols) * (alto + g);
                return (
                    <g key={k}>
                        <rect x={x} y={y} width={ancho} height={alto} rx={n > 2 ? 2 : 5} fill={color} fillOpacity={k % 2 ? 0.75 : 0.9} />
                        {etiquetas && <text x={x + ancho / 2} y={y + alto / 2 + 6} textAnchor="middle"
                                            style={{ fontFamily: 'var(--a3-sans)', fontSize: 18, fill: '#FFFFFF', fontWeight: 600 }}>{etiquetas[k]}</text>}
                    </g>
                );
            })}
        </svg>
    );
}

const Bloque = ({ color, titulo, children }) => (
    <div style={{ flex: 1, minWidth: 0, borderLeft: `5px solid ${color}`, padding: '6px 0 6px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <p style={{ margin: 0, fontSize: 'var(--a3-fs-seccion)', color }}>{titulo}</p>
        {children}
    </div>
);
const Cifra = ({ n, texto, color }) => (
    <p style={{ margin: 0, display: 'flex', alignItems: 'baseline', gap: 14, color: 'var(--sl-text)', fontSize: 'var(--a3-fs-cuerpo)', lineHeight: 1.3 }}>
        <span style={{ fontSize: 54, fontWeight: 700, color, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{n}</span>{texto}
    </p>
);
const Paso = ({ children }) => <p style={{ margin: 0, fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-muted)' }}>{children}</p>;

export default function A3R08({ theme = 'dark' }) {
    return (
        <SlideLayout title="Costo del gradiente: diferencias finitas frente al adjunto" theme={theme} justify="flex-start">
            <p style={{ margin: '0 0 14px', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)', lineHeight: 1.35 }}>
                Optimizar exige <InlineMath math="\nabla\hat J" />: cuánto cambia <InlineMath math="\hat J" /> al mover cada uno de los {NU} controles{' '}
                <InlineMath math={`(Q_1,\\dots,Q_{${NQ}},z_p)`} />. Cada evaluación de <InlineMath math="\hat J" /> es una simulación completa.
            </p>
            <div style={{ display: 'flex', gap: 40, alignItems: 'stretch' }}>
                <Bloque color="var(--a3-pluma)" titulo="Diferencias finitas">
                    <Eq math={eqFD} compacta />
                    <Paso>{NU} componentes del control → {NU} perturbaciones → {NU} resoluciones del estado</Paso>
                    <Tira n={NU} color="var(--a3-pluma)" />
                    <Cifra n={NU} color="var(--a3-pluma)" texto={<>simulaciones por gradiente<span className="a3-completa">, además de <InlineMath math="\hat J(u)" />; {2 * NU} centradas</span></>} />
                </Bloque>
                <Bloque color="var(--a3-valido)" titulo="Método adjunto">
                    <Eq math={eqAdj} compacta />
                    <Paso>un problema de estado (adelante) → un problema adjunto (atrás) → las {NU} derivadas a la vez</Paso>
                    <Tira n={2} color="var(--a3-valido)" etiquetas={['estado', 'adjunto']} />
                    <Cifra n="2" color="var(--a3-valido)" texto={<>resoluciones por gradiente<span className="a3-completa"> (así lo hace la implementación: el estado se guarda y el adjunto lo reutiliza)</span></>} />
                </Bloque>
            </div>
            <p style={{ margin: '16px 0 0', padding: '8px 14px', borderLeft: '5px solid var(--a3-valido)', fontSize: 'var(--a3-fs-cuerpo)', color: 'var(--sl-text)' }}>
                El costo del adjunto no crece con el número de controles: {NU} o {10 * NU} componentes cuestan lo mismo.
            </p>
            <Notas titulo="Conteo de resoluciones y costos que no entran">
                <p>
                    Por gradiente, con <InlineMath math="\hat J(u)" /> ya calculado: diferencias hacia adelante, {NU} resoluciones del estado (una por{' '}
                    <InlineMath math="u+\delta e_i" />); centradas, {2 * NU}. El optimizador no usa diferencias finitas: solo aparecen en las pruebas del gradiente.
                    El adjunto resuelve una vez el estado hacia adelante y una vez el sistema adjunto hacia atrás <Cita k="manzoni2021optimal" />; el adjunto
                    es lineal y usa las mismas matrices (transpuestas) del estado, así que cuesta aproximadamente lo mismo que una simulación.
                </p>
                <p>
                    Implementación: trust-constr pide <InlineMath math="\hat J" /> y <InlineMath math="\nabla\hat J" /> por separado. Desde el 27-nov-2026 el
                    estado resuelto para <InlineMath math="\hat J" /> se guarda y el gradiente lo reutiliza: cada punto evaluado cuesta una simulación directa y
                    una adjunta (antes eran dos directas y una adjunta). Los iterados no cambian; el tiempo de cómputo baja un tercio.
                </p>
                <p>
                    Costos que no entran en la comparación: los pasos rechazados (se evalúan igual), la proyección para la medida de criticidad χ (un
                    problema cuadrático de {NU} variables, unos 2 s por iteración), el subproblema de la región de confianza y la matriz BFGS de {NU} × {NU} (sin
                    EDP), la memoria del estado completo para el adjunto (unos 75 MB) y que un paso del adjunto ensambla más matrices que uno del estado.
                </p>
            </Notas>
        </SlideLayout>
    );
}

A3R08.ecuaciones = [];                       // la fórmula de diferencias finitas va sin número (no se cita)
