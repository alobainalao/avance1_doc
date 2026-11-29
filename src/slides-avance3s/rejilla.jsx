import React, { useEffect, useRef, useState } from 'react';

// Rejilla 3 × 2 en video (láminas de campos y de adjuntos, 29-nov-2026): el procedimiento de las rejillas de antes
// (codigo/scripts/animate_grid.py en e800350; ahora codigo/scripts/animar_rejilla_simplificada.py): un solo MP4 con los seis
// paneles, así que van sincronizados. Hay una versión por tema (fondo y color del texto de la presentación). El video avanza a
// 40 h de simulación por segundo; los adjuntos van de T hacia 0. Debajo, los mismos controles que las animaciones de la
// presentación: ❚❚/▶, deslizador e instante t.
const B = process.env.PUBLIC_URL;
const HPS = 40;

export function VideoRejilla({ nombre, theme, t0, t1, adjunto = false }) {
    const ref = useRef(null);
    const [pos, setPos] = useState(0);                 // segundos de video
    const [corriendo, setCorriendo] = useState(true);
    const dur = (t1 - t0) / HPS;
    useEffect(() => {
        let raf;
        const paso = () => { if (ref.current) setPos(ref.current.currentTime); raf = requestAnimationFrame(paso); };
        raf = requestAnimationFrame(paso);
        return () => cancelAnimationFrame(raf);
    }, []);
    const alternar = () => {
        const v = ref.current;
        if (!v) return;
        if (v.paused) { v.play(); setCorriendo(true); } else { v.pause(); setCorriendo(false); }
    };
    const ir = (s) => { if (ref.current) ref.current.currentTime = s; };
    const t = adjunto ? t1 - pos * HPS : t0 + pos * HPS;
    const estilo = { fontFamily: 'var(--a3-sans)', fontSize: 'var(--a3-fs-etiqueta)', color: 'var(--sl-text)' };
    return (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <video ref={ref} key={`${nombre}-${theme}`} autoPlay loop muted playsInline
                   src={`${B}/videos/simplificada/${nombre}_${theme === 'light' ? 'claro' : 'oscuro'}.mp4`}
                   style={{ flex: 1, minHeight: 0, width: '100%', objectFit: 'contain' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
                <button type="button" onClick={alternar} title={corriendo ? 'pausa' : 'seguir'}
                        style={{ all: 'unset', cursor: 'pointer', width: 34, height: 34, borderRadius: 17, border: '2px solid var(--sl-accent)',
                                 color: 'var(--sl-accent)', display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 700, lineHeight: 1 }}>
                    {corriendo ? '❚❚' : '▶'}
                </button>
                <input type="range" min={0} max={dur} step={0.05} value={Math.min(pos, dur)} onChange={e => ir(Number(e.target.value))}
                       onPointerUp={e => e.target.blur()} aria-label="instante" style={{ flex: 1, accentColor: 'var(--sl-accent)', cursor: 'pointer' }} />
                <span style={{ ...estilo, minWidth: 210, fontVariantNumeric: 'tabular-nums' }}>
                    t = {(Math.max(t0, Math.min(t1, t)) / 24).toFixed(1)} días{adjunto ? ' (de T hacia 0)' : ''}
                </span>
            </div>
        </div>
    );
}
