// slideConfig.avance3s.js — avance 3, versión simplificada (26-nov-2026).
// Una sola metodología: modelo MRMT con elementos finitos, resuelto por bloques (reducción por complemento de Schur), y su
// optimización con el método adjunto. No sustituye al avance 3 (slideConfig.avance3.js, intacto; etiqueta git
// avance3-v03-antes-simplificada): las láminas que cambian son copias en slides-avance3s/ (A3Rnn); las que se conservan
// tal cual se importan de slides-avance3/. Revisión del 28-nov-2026: la 12 pasa a una copia propia (A3R16, ejes con magnitud y
// unidad) y la 22 (solución óptima en el acuífero, A3R14) sale de la secuencia por redundante (oculta: el archivo y sus datos quedan).
import A3D04 from '../slides-avance3/A3D04.jsx';
import A3D05 from '../slides-avance3/A3D05.jsx';
import A3R18 from '../slides-avance3s/A3R18.jsx';      // copia de A3D08 con la notación del paso 3 revisada (30-nov)
import A3E01 from '../slides-avance3s/A3E01.jsx';      // estudio: las 360 desigualdades (30-nov)
import { EstudioTC1, EstudioTC2, EstudioTC3, EstudioTC4, EstudioTC5 } from '../slides-avance3s/A3E02.jsx';   // estudio: trust-constr (30-nov)
import A3D09 from '../slides-avance3/A3D09.jsx';
import A3D10 from '../slides-avance3/A3D10.jsx';
import A3N09 from '../slides-avance3/A3N09.jsx';
import '../slides-avance3/avance3.css';
import '../slides-avance3s/avance3s.css';
import { enVersion } from '../slides-avance3/version.jsx';
import A3R01 from '../slides-avance3s/A3R01.jsx';
import A3R02 from '../slides-avance3s/A3R02.jsx';
import A3R03 from '../slides-avance3s/A3R03.jsx';
import A3R04 from '../slides-avance3s/A3R04.jsx';
import A3R05 from '../slides-avance3s/A3R05.jsx';
import A3R06 from '../slides-avance3s/A3R06.jsx';
import A3R07 from '../slides-avance3s/A3R07.jsx';
import A3R08 from '../slides-avance3s/A3R08.jsx';
import A3R09 from '../slides-avance3s/A3R09.jsx';
import A3R10 from '../slides-avance3s/A3R10.jsx';
import A3R11 from '../slides-avance3s/A3R11.jsx';
import A3R12 from '../slides-avance3s/A3R12.jsx';
import A3R13 from '../slides-avance3s/A3R13.jsx';
import A3R14 from '../slides-avance3s/A3R14.jsx';
import A3R15 from '../slides-avance3s/A3R15.jsx';
import A3R16 from '../slides-avance3s/A3R16.jsx';
import A3R17 from '../slides-avance3s/A3R17.jsx';
import { referenciasLaminaS, tituloReferenciasS, N_LAMINAS_S } from '../slides-avance3s/referencias.jsx';

// Narrativa: problema físico → modelo MRMT → resolución numérica → campos de estado → problema de control → método
// adjunto → algoritmo con restricciones → resultados óptimos → trabajo realizado y proyectado. Entre corchetes, la lámina
// de la versión 03 de la que sale (numeración pública con 42 láminas, la que usó la revisión del 26-nov-2026).
const avance3sSlides = [
    { id: 1, title: null, component: null, duration: 30, section: 'Portada', special: null },                                   // [1]
    { id: 2, title: 'Del acuífero de Sabinas a la pregunta', component: A3R01, duration: 50, section: 'Problema', special: null },    // [2], más rápida
    { id: 3, title: 'Objetivos y estado de avance', component: A3R02, duration: 45, section: 'Problema', special: null },             // [3]
    { id: 4, title: 'Dominio, física y discretización', component: A3R03, duration: 60, section: 'Modelo', special: null },          // [4]
    { id: 5, title: 'Modelo MRMT: el sistema que se resuelve', component: A3R04, duration: 75, section: 'Modelo', special: null },   // [5] + [6]
    { id: 6, title: 'Condiciones de frontera', component: A3N09, duration: 45, section: 'Modelo', special: null },                  // [7]
    { id: 7, title: 'Malla de elementos finitos', component: A3R06, duration: 40, section: 'Modelo', special: null },               // [11]
    { id: 8, title: 'Del modelo continuo al sistema de cada paso', component: A3R05, duration: 90, section: 'Modelo', special: null }, // nueva; 30-nov: después de fronteras y malla (pedido del usuario)
    { id: 9, title: 'Campos del modelo MRMT por bloques', component: A3R07, duration: 60, section: 'Modelo', special: null },        // [12]–[14]
    { id: 10, title: 'El problema de control óptimo', component: A3D04, duration: 75, section: 'Control', special: null },          // [15]
    { id: 11, title: 'Conjunto admisible: bomba, pozo y tanque', component: A3D05, duration: 60, section: 'Control', special: null }, // [16]
    { id: 12, title: 'Demanda, bomba y tanque', component: A3R16, duration: 50, section: 'Control', special: null },                // [17]
    { id: 13, title: 'Costo del gradiente: diferencias finitas frente al adjunto', component: A3R08, duration: 50, section: 'Adjunto', special: null }, // [18]
    { id: 14, title: 'Método adjunto: el Lagrangiano en cinco pasos', component: A3R18, duration: 90, section: 'Adjunto', special: null }, // [19]
    { id: 15, title: 'El sistema adjunto se resuelve hacia atrás', component: A3D09, duration: 75, section: 'Adjunto', special: null }, // [20]
    { id: 16, title: 'Del adjunto al gradiente', component: A3D10, duration: 60, section: 'Adjunto', special: null },               // [21]
    { id: 17, title: 'Verificación del gradiente', component: A3R09, duration: 60, section: 'Adjunto', special: null },             // [22]
    { id: 18, title: 'Los cinco adjuntos del modelo MRMT por bloques', component: A3R10, duration: 50, section: 'Adjunto', special: null },                     // [23]–[25]
    { id: 19, title: 'Restricciones: proyectar o no salir', component: A3R11, duration: 60, section: 'Optimización', special: null }, // [27]
    { id: 20, title: 'Algoritmo: región de confianza con barrera', component: A3R12, duration: 90, section: 'Optimización', special: null }, // [28]
    { id: 21, title: 'Convergencia y controles', component: A3R13, duration: 75, section: 'Resultados', special: null },            // [29]–[36]
    { id: 21.5, title: 'MRMT por bloques: mismo óptimo, misma trayectoria y casos de referencia', component: A3R17, duration: 75, section: 'Resultados', special: null }, // 30-nov: solo MRMT (sin la serie 33) + casos de referencia
    { id: 22, title: 'La solución óptima en el acuífero', component: A3R14, duration: 75, section: 'Resultados', special: null, oculta: true }, // [29]–[36]; fuera desde el 28-nov
    { id: 23, title: 'Trabajo realizado y proyectado', component: A3R15, duration: 45, section: 'Cierre', special: null },          // [37] + [38]
    ...Array.from({ length: N_LAMINAS_S }, (_, i) => ({ id: 24 + i / 10, title: tituloReferenciasS(i), component: referenciasLaminaS(i), duration: 10, section: 'Cierre', special: null })),
    // Apéndice de estudio (30-nov-2026, pedido del usuario): solo en la versión de estudio, al final para no cambiar la numeración.
    { id: 40, title: 'Estudio · Las 360 desigualdades de 𝒰ad', component: A3E01, duration: 0, section: 'Estudio', special: null, estudio: true },
    { id: 41, title: 'Estudio · trust-constr (1): el problema que resuelve', component: EstudioTC1, duration: 0, section: 'Estudio', special: null, estudio: true },
    { id: 42, title: 'Estudio · trust-constr (2): un paso con μ fijo', component: EstudioTC2, duration: 0, section: 'Estudio', special: null, estudio: true },
    { id: 43, title: 'Estudio · trust-constr (3): μ, parada e iteraciones', component: EstudioTC3, duration: 0, section: 'Estudio', special: null, estudio: true },
    { id: 44, title: 'Estudio · trust-constr (4): lo que hizo R1', component: EstudioTC4, duration: 0, section: 'Estudio', special: null, estudio: true },
    { id: 45, title: 'Estudio · trust-constr (5): el algoritmo completo', component: EstudioTC5, duration: 0, section: 'Estudio', special: null, estudio: true },
];

export const avance3sVisibles = avance3sSlides.filter(sl => !sl.oculta).map((sl, i) => ({ ...sl, id: i + 1 }));
// la pública no lleva el apéndice de estudio (va al final, así que la numeración de las demás es la misma en las dos)
export const avance3sPublica = avance3sVisibles.filter(sl => !sl.estudio).map(sl => ({ ...sl, component: enVersion(sl.component, 'publica') }));
const secciones = lista => lista.reduce((acc, sl) => {
    const ult = acc[acc.length - 1];
    if (ult && ult.label === sl.section) ult.end = sl.id;
    else acc.push({ label: sl.section, start: sl.id, end: sl.id });
    return acc;
}, []);
export const avance3sSecciones = secciones(avance3sVisibles);
export const avance3sSeccionesPublica = secciones(avance3sPublica);

export default avance3sVisibles;
