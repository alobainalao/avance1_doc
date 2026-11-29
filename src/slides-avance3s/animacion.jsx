import React, { useEffect, useMemo, useRef, useState } from 'react';
import { POLIGONO, POZO, FUENTE, X, Z } from '../slides-avance3/escena.jsx';
import { reducida } from '../slides-avance3/anim.js';
import { TURBO, INFERNO } from './paletasInvestigacion.js';

// Animación continua y sincronizada de los campos (láminas de campos y de adjuntos, 28-nov-2026). Los datos son el ráster
// de TODOS los cuadros guardados por la simulación (animBloque.js: codigo/scripts/exportar_simplificada_js.py, un cuadro
// cada 2 pasos de 10 h, cuantizado a 8 bits en la escala de cada campo). Un solo reloj por lámina (requestAnimationFrame)
// marca el instante físico t [h]; cada lienzo dibuja el cuadro de ese t interpolando linealmente, en la escala del campo,
// entre los dos cuadros guardados que lo encierran (nunca extrapola: antes del primero y después del último se queda en
// ellos). Así los paneles muestran el mismo instante, con la misma referencia temporal, y los controles son comunes.
// Paletas: las de la investigación (codigo/view/plot.py:get_colormaps, paletasInvestigacion.js): turbo para h, |u| y los
// adjuntos; gris en cero e inferno invertida para C. Las mismas de las figuras y los videos de bfr y fenicsx.

// Compresión por tramos (valor, largo) en base64 → Uint8Array(n); 0 = fuera del dominio.
export function decodificar(b64, n) {
    const s = atob(b64), out = new Uint8Array(n);
    let k = 0;
    for (let i = 0; i < s.length; i += 2) {
        const v = s.charCodeAt(i), c = s.charCodeAt(i + 1);
        out.fill(v, k, k + c);
        k += c;
    }
    return out;
}

const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const TABLAS = { H: TURBO, U: TURBO, adj: TURBO, C: INFERNO };

// color (r, g, b, a) del índice 0…255: 0 → transparente (fuera del dominio); 1 … 255 → color 1 … 255 de la paleta de la
// investigación (en «adj» la escala es simétrica: 1 → −máx, 128 → 0, 255 → +máx).
export function colorIndice(paleta, i) {
    if (i === 0) return [0, 0, 0, 0];
    return [...hex(TABLAS[paleta][i - 1]), 255];
}
const LUTS = {};
function lut(paleta) {
    if (!LUTS[paleta]) {
        const t = new Uint8ClampedArray(256 * 4);
        for (let i = 0; i < 256; i++) t.set(colorIndice(paleta, i), 4 * i);
        LUTS[paleta] = t;
    }
    return LUTS[paleta];
}

// Reloj compartido: t [h] de t0 a t1 a `hps` horas por segundo (hacia atrás si `atras`: los adjuntos se resuelven desde T);
// al llegar al final espera un momento y vuelve a empezar. Los lienzos se suscriben y dibujan en cada cuadro; el texto y el
// deslizador leen el tiempo con useTiempo (unas 12 veces por segundo). Con prefers-reduced-motion queda quieto al final.
function crearReloj(t0, t1, hps, atras) {
    const subs = new Set(), ini = atras ? t1 : t0, fin = atras ? t0 : t1, signo = atras ? -1 : 1;
    const r = { t: reducida() ? fin : ini, corriendo: !reducida(), t0, t1, atras };
    let raf = 0, prev = null, espera = 0;
    const emitir = () => subs.forEach(f => f(r.t, r.corriendo));
    const paso = (ms) => {
        if (prev !== null && r.corriendo) {
            const dt = Math.min(0.1, (ms - prev) / 1000);
            if (r.t === fin) {
                espera += dt;
                if (espera > 1.5) { espera = 0; r.t = ini; }
            } else {
                r.t += signo * dt * hps;
                if ((r.t - fin) * signo >= 0) r.t = fin;
            }
        }
        prev = ms;
        emitir();
        raf = requestAnimationFrame(paso);
    };
    r.arrancar = () => { raf = requestAnimationFrame(paso); };
    r.parar = () => cancelAnimationFrame(raf);
    r.suscribir = (f) => { subs.add(f); f(r.t, r.corriendo); return () => subs.delete(f); };
    r.alternar = () => { if (reducida()) return; r.corriendo = !r.corriendo; prev = null; emitir(); };
    r.ir = (t) => { r.t = Math.max(t0, Math.min(t1, t)); espera = 0; emitir(); };
    return r;
}
export function useRelojCampos(t0, t1, hps = 40, atras = false) {
    const ref = useRef(null);
    if (!ref.current) ref.current = crearReloj(t0, t1, hps, atras);
    useEffect(() => { const r = ref.current; r.arrancar(); return () => r.parar(); }, []);
    return ref.current;
}
export function useTiempo(reloj, hz = 12) {
    const [st, setSt] = useState({ t: reloj.t, corriendo: reloj.corriendo });
    useEffect(() => {
        let ultimo = -1e9, ultT = null, ultC = null;
        return reloj.suscribir((t, corriendo) => {
            const ahora = performance.now();
            if (ahora - ultimo < 1000 / hz && corriendo === ultC && t !== reloj.t0 && t !== reloj.t1) return;
            if (t === ultT && corriendo === ultC) return;
            ultimo = ahora; ultT = t; ultC = corriendo;
            setSt({ t, corriendo });
        });
    }, [reloj, hz]);
    return st;
}

// Cuadro: lienzo nx × ny con el campo en el instante del reloj, bajo el contorno del dominio, el pozo y la fuente (SVG).
// Interpola linealmente, en la escala cuantizada del campo, entre los dos cuadros guardados que encierran t.
const RECORTE = POLIGONO.split(' ').map(p => p.split(',').map(Number)).map(([x, y]) => `${(x / 10).toFixed(2)}% ${(y / 2.96).toFixed(2)}%`).join(', ');
// Con `flechas` (ANIM.*.flechas, exportar_simplificada_js.py:flechas_js) dibuja encima la dirección de la velocidad como en los
// videos de la investigación (experimentos/animar.py): flechas negras de largo fijo, 1/50 del ancho (quiver scale = 50), cuerpo
// de 0.0015 del ancho, cabeza de 4 × 4 cuerpos y opacidad 0.7, en la rejilla 40 × 13; la dirección se interpola entre los dos
// cuadros guardados (suma ponderada de los vectores unitarios).
const QF = 2;                                      // resolución del lienzo de flechas: 2 píxeles por unidad de escena
function dibujarFlechas(ctx, fl, angA, angB, w) {
    const L = 1000 / 50, cw = 0.0015 * 1000, hw = 4 * cw, hl = 4 * cw;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    for (let i = 0; i < fl.x.length; i++) {
        const a = angA[i] / 256 * 2 * Math.PI, b = angB[i] / 256 * 2 * Math.PI;
        const ux = (1 - w) * Math.cos(a) + w * Math.cos(b), uy = (1 - w) * Math.sin(a) + w * Math.sin(b);
        const n = Math.hypot(ux, uy);
        if (n < 1e-9) continue;
        const c = ux / n, s = uy / n, x0 = (fl.x[i] + 4) * QF, y0 = (fl.z[i] + 4) * QF;
        const P = (u, v) => [x0 + QF * (u * c - v * s), y0 + QF * (u * s + v * c)];
        ctx.beginPath();
        [[0, -cw / 2], [L - hl, -cw / 2], [L - hl, -hw / 2], [L, 0], [L - hl, hw / 2], [L - hl, cw / 2], [0, cw / 2]]
            .forEach(([u, v], k) => { const [X, Y] = P(u, v); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.closePath();
        ctx.fill();
    }
}
const angulos = (b64) => Uint8Array.from(atob(b64), ch => ch.charCodeAt(0));

const RECORTE_F = POLIGONO.split(' ').map(p => p.split(',').map(Number)).map(([x, y]) => `${(100 * (x + 4) / 1008).toFixed(2)}% ${(100 * (y + 4) / 304).toFixed(2)}%`).join(', ');
export function Cuadro({ reloj, campo, t_h, nx, ny, paleta, zp, suavizado = true, flechas }) {
    const lienzo = useRef(null), lienzoF = useRef(null), cache = useRef({}), cacheF = useRef({});
    const tabla = useMemo(() => lut(paleta), [paleta]);
    useEffect(() => {
        const ctx = lienzo.current.getContext('2d'), n = nx * ny, img = ctx.createImageData(nx, ny), px = img.data;
        const cuadro = k => cache.current[k] || (cache.current[k] = decodificar(campo.cuadros[k], n));
        const dibujar = (t) => {
            let k = 0;
            while (k < t_h.length - 2 && t_h[k + 1] <= t) k++;
            const ta = t_h[k], tb = t_h[k + 1], w = tb > ta ? Math.max(0, Math.min(1, (t - ta) / (tb - ta))) : 0;
            const a = cuadro(k), b = cuadro(Math.min(k + 1, t_h.length - 1));
            for (let i = 0; i < n; i++) {
                const va = a[i], vb = b[i];
                const v = va === 0 || vb === 0 ? 0 : Math.round(va + (vb - va) * w);
                px.set(tabla.subarray(4 * v, 4 * v + 4), 4 * i);
            }
            ctx.putImageData(img, 0, 0);
            if (flechas && lienzoF.current) {
                const ang = j => cacheF.current[j] || (cacheF.current[j] = angulos(flechas.cuadros[j]));
                dibujarFlechas(lienzoF.current.getContext('2d'), flechas, ang(k), ang(Math.min(k + 1, t_h.length - 1)), w);
            }
        };
        return reloj.suscribir(dibujar);
    }, [reloj, campo, t_h, nx, ny, tabla, flechas]);
    return (
        <div style={{ position: 'relative', width: '100%', aspectRatio: '1008 / 304' }}>
            <canvas ref={lienzo} width={nx} height={ny}
                    style={{ position: 'absolute', left: `${100 * 4 / 1008}%`, top: `${100 * 4 / 304}%`, width: `${100 * 1000 / 1008}%`,
                             height: `${100 * 296 / 304}%`, clipPath: `polygon(${RECORTE})`, imageRendering: suavizado ? 'auto' : 'pixelated' }} />
            {flechas && <canvas ref={lienzoF} width={1008 * QF} height={304 * QF}
                                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', clipPath: `polygon(${RECORTE_F})` }} />}
            <svg viewBox="-4 -4 1008 304" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} preserveAspectRatio="xMidYMid meet">
                <polygon points={POLIGONO} fill="none" stroke="var(--sl-text)" strokeWidth="1.4" />
                {/* pozo y fuente en blanco con borde negro: se ven sobre cualquier color de turbo o inferno y en los dos temas */}
                {zp !== undefined && (
                    <g>
                        <line x1={X(POZO.x)} y1={0} x2={X(POZO.x)} y2={Z(zp)} stroke="#000" strokeWidth="4.4" />
                        <line x1={X(POZO.x)} y1={0} x2={X(POZO.x)} y2={Z(zp)} stroke="#fff" strokeWidth="2" />
                        <circle cx={X(POZO.x)} cy={Z(zp)} r="5.5" fill="#fff" stroke="#000" strokeWidth="1.6" />
                    </g>
                )}
                <circle cx={X(FUENTE.x)} cy={Z(FUENTE.z)} r="4.5" fill="none" stroke="#000" strokeWidth="3.4" />
                <circle cx={X(FUENTE.x)} cy={Z(FUENTE.z)} r="4.5" fill="none" stroke="#fff" strokeWidth="1.5" />
            </svg>
        </div>
    );
}

// Posición (0…1) de un valor en la escala del campo (la misma cuantización del exportador).
export function posicionEscala(escala, v) {
    if (escala.tipo === 'lin') return (v - escala.min) / (escala.max - escala.min);
    if (escala.tipo === 'log') return (Math.log10(v) - Math.log10(escala.min)) / (Math.log10(escala.max) - Math.log10(escala.min));
    const r = Math.abs(v) / (escala.max || 1);           // symlog: v ya normalizado si escala.max = 1
    return 0.5 + 0.5 * Math.sign(v) * Math.max(0, Math.min(1, (Math.log10(Math.max(r, 1e-300)) - Math.log10(escala.piso)) / -Math.log10(escala.piso)));
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const pot = (v) => {
    const e = Math.round(Math.log10(Math.abs(v)));
    if (Math.abs(Math.log10(Math.abs(v)) - e) > 0.01) return Math.abs(v) >= 1 ? v.toFixed(0) : v.toPrecision(1);
    const m = e >= 0 && e <= 2 ? String(10 ** e) : `10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(c => SUP[c]).join('')}`;
    return (v < 0 ? '−' : '') + m;
};
// marcas de la barra según la escala
export function marcasEscala(escala) {
    if (escala.tipo === 'lin') {
        const n = 4, d = (escala.max - escala.min) / n;
        return Array.from({ length: n + 1 }, (_, k) => { const v = escala.min + k * d; return [v, v.toFixed(d < 1 ? 1 : 0)]; });
    }
    if (escala.tipo === 'log') {
        const m = [];
        // potencias de 10 dentro de la escala, sin las que quedarían encimadas con el rótulo del máximo (< 8 % del ancho)
        const lmin = Math.log10(escala.min), ancho = Math.log10(escala.max) - lmin;
        for (let e = Math.ceil(lmin - 1e-9); 10 ** e < escala.max; e++) if ((Math.log10(escala.max) - e) / ancho > 0.08) m.push([10 ** e, pot(10 ** e)]);
        m.push([escala.max, escala.max >= 10 ? escala.max.toFixed(0) : escala.max.toFixed(1)]);
        return m;
    }
    // simétrica: ±piso cae en el centro (lo transparente), así que ahí se rotula 0
    const pos = [0.01, 0.1, 1].filter(v => v > escala.piso * 1.0001);
    return [...pos.slice().reverse().map(v => [-v, pot(-v)]), [0, '0'], ...pos.map(v => [v, pot(v)])];
}

// Barra de colores continua con las marcas de la escala y la unidad.
export function BarraContinua({ escala, paleta, unidad, ancho = 360, normalizada = false }) {
    const esc = normalizada ? { ...escala, max: 1 } : escala;
    const paradas = Array.from({ length: 33 }, (_, k) => { const i = 1 + Math.round(k / 32 * 254), [r, g, b, a] = colorIndice(paleta, i); return [k / 32, `rgba(${r},${g},${b},${a / 255})`]; });
    const id = `bc-${paleta}-${Math.round(1000 * esc.max)}`;
    const eje = { fontFamily: 'var(--a3-sans)', fontSize: 13, fill: 'var(--sl-muted)' };
    return (
        <svg viewBox={`-20 0 ${ancho + 110} 36`} style={{ width: ancho + 130, display: 'block' }}>
            <defs>
                <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
                    {paradas.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
                </linearGradient>
            </defs>
            <rect x={0} y={2} width={ancho} height={12} fill={`url(#${id})`} stroke="var(--a3-filete)" strokeWidth="0.4" />
            {marcasEscala(esc).map(([v, et]) => {
                const x = ancho * posicionEscala(esc, v);
                return (
                    <g key={et}>
                        <line x1={x} x2={x} y1={14} y2={18} stroke="var(--sl-muted)" strokeWidth="0.8" />
                        <text x={x} y={30} textAnchor="middle" style={eje}>{et}</text>
                    </g>
                );
            })}
            <text x={ancho + 14} y={13} style={{ ...eje, fill: 'var(--sl-text)' }}>{unidad}</text>
        </svg>
    );
}

// Controles comunes: pausa/sigue, deslizador del instante y rótulo del tiempo; tabIndex evita que el clic cambie de lámina.
export function Controles({ reloj, rotulo }) {
    const { t, corriendo } = useTiempo(reloj);
    const dias = t / 24;
    const estilo = { fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)' };
    return (
        <div tabIndex={-1} style={{ display: 'flex', alignItems: 'center', gap: 14, outline: 'none' }}>
            <button type="button" onClick={reloj.alternar} title={corriendo ? 'pausa' : 'seguir'}
                    style={{ all: 'unset', cursor: 'pointer', width: 34, height: 34, borderRadius: 17, border: '2px solid var(--sl-accent)',
                             color: 'var(--sl-accent)', display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 700, lineHeight: 1 }}>
                {corriendo ? '❚❚' : '▶'}
            </button>
            <input type="range" min={reloj.t0} max={reloj.t1} step={1} value={t} onChange={e => reloj.ir(Number(e.target.value))}
                   onPointerUp={e => e.target.blur()} aria-label="instante" style={{ flex: 1, accentColor: 'var(--sl-accent)', cursor: 'pointer' }} />
            <span style={{ ...estilo, minWidth: 150, fontVariantNumeric: 'tabular-nums' }}>
                {reloj.atras ? 'τ' : 't'} = {dias.toFixed(1)} días{rotulo ? ` ${rotulo}` : ''}
            </span>
        </div>
    );
}
