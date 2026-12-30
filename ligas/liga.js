// Liga FIFA 26, temporada 1. Lo usan la página pública, el panel y la API.
// Para cambiar un nombre (por ejemplo, cuando entre el jugador 10), se edita solo `nombre`:
// el `id` no se toca, así se mantienen el fixture y los resultados.

export const LIGA = {
  id: "fifa26-t1",
  nombre: "Liga FIFA 26",
  inicio: "2026-12-22", // martes de la fecha 1; cada fecha se juega completa un martes
  hora: "20 hs",
  puntos: { ganado: 3, empatado: 1, perdido: 0 },
  clasificanCopa: 8,
  descienden: 2,
  // Orden de inscripción: los primeros 8 juegan la Copa Imperio Gamer.
  jugadores: [
    { id: "j1", nombre: "Tanont_dlt02" },
    { id: "j2", nombre: "Cratos-Gamer360" },
    { id: "j3", nombre: "albertinsky" },
    { id: "j4", nombre: "Lucho" },
    { id: "j5", nombre: "Yahiko_173" },
    { id: "j6", nombre: "FaNaRiusC7" },
    { id: "j7", nombre: "LamineYamalForWin", alFinal: true }, // su partido va siempre entre los 2 últimos de la fecha
    { id: "j8", nombre: "Mateo Mayoral" },
    { id: "j9", nombre: "|DGN|" },
    { id: "j10", nombre: "Dolang" },
  ],
};

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// Copa Imperio Gamer: cada dos semanas los jueves (la ida de cuartos, el miércoles 30/12). Los cruces salen por sorteo.
// Resultados cargados desde el código (gl = goles del local, gv = del visitante).
// Si se carga o corrige un resultado desde /ligas/admin, el del panel tiene prioridad.
export const RESULTADOS_CARGADOS = {
  // Fecha 1 · martes 22/12
  "f1-1": { gl: 1, gv: 1 }, // Tanont_dlt02 1-1 Dolang
  "f1-2": { gl: 1, gv: 8 }, // Cratos-Gamer360 1-8 |DGN|
  "f1-3": { gl: 4, gv: 2 }, // albertinsky 4-2 Mateo Mayoral
  "f1-4": { gl: 7, gv: 5 }, // Lucho 7-5 LamineYamalForWin
  "f1-5": { gl: 8, gv: 2 }, // Yahiko_173 8-2 FaNaRiusC7
  // Fecha 2 · martes 29/12
  "f2-1": { gl: 3, gv: 3 }, // |DGN| 3-3 Tanont_dlt02
  "f2-2": { gl: 6, gv: 0 }, // Dolang 6-0 Mateo Mayoral
  "f2-4": { gl: 3, gv: 2 }, // albertinsky 3-2 FaNaRiusC7
  "f2-5": { gl: 2, gv: 4 }, // Lucho 2-4 Yahiko_173
  "f2-3": { gl: 4, gv: 11 }, // Cratos-Gamer360 4-11 LamineYamalForWin
};

export const COPA_IG = {
  nombre: "Copa Imperio Gamer",
  hora: "20 hs",
  rondas: [
    { id: "cig-1", nombre: "Cuartos de final · ida", corto: "Cuartos ida", fecha: "2026-12-30", partidos: 4 },
    { id: "cig-2", nombre: "Cuartos de final · vuelta", corto: "Cuartos vuelta", fecha: "2027-01-14", partidos: 4 },
    { id: "cig-3", nombre: "Semifinales · ida", corto: "Semis ida", fecha: "2027-01-28", partidos: 2 },
    { id: "cig-4", nombre: "Semifinales · vuelta", corto: "Semis vuelta", fecha: "2027-02-11", partidos: 2 },
    { id: "cig-5", nombre: "Final", corto: "Final", fecha: "2027-02-25", partidos: 1 },
  ],
};

// La Copa (playoffs de la Liga): los 8 mejores de la tabla, un partido por ronda, los martes.
export const COPA_LIGA = {
  nombre: "Playoff",
  hora: "20 hs",
  rondas: [
    { id: "cl-1", nombre: "Cuartos de final", corto: "Cuartos", fecha: "2027-02-23",
      cruces: [["1° de la Liga", "8° de la Liga"], ["4° de la Liga", "5° de la Liga"], ["2° de la Liga", "7° de la Liga"], ["3° de la Liga", "6° de la Liga"]] },
    { id: "cl-2", nombre: "Semifinales", corto: "Semis", fecha: "2027-03-02",
      cruces: [["Ganador 1° vs 8°", "Ganador 4° vs 5°"], ["Ganador 2° vs 7°", "Ganador 3° vs 6°"]] },
    { id: "cl-3", nombre: "Final", corto: "Final", fecha: "2027-03-09", cruces: [["Ganador semi 1", "Ganador semi 2"]] },
  ],
};

export const jugador = (id) => LIGA.jugadores.find((j) => j.id === id);

function sumarDias(iso, n) {
  const [a, m, d] = iso.split("-").map(Number);
  const f = new Date(Date.UTC(a, m - 1, d + n));
  return { iso: f.toISOString().slice(0, 10), dia: DIAS[f.getUTCDay()], numero: f.getUTCDate(), mes: MESES[f.getUTCMonth()] };
}

// Todos contra todos por el método del círculo: 9 fechas de 5 partidos, cada uno juega una vez con cada rival.
export function fixture() {
  const ids = LIGA.jugadores.map((j) => j.id);
  const n = ids.length;
  let ronda = [...ids];
  const fechas = [];
  for (let f = 0; f < n - 1; f++) {
    const dia = sumarDias(LIGA.inicio, f * 7);
    const partidos = [];
    for (let i = 0; i < n / 2; i++) {
      let [local, visitante] = [ronda[i], ronda[n - 1 - i]];
      if (i === 0 && f % 2) [local, visitante] = [visitante, local];
      partidos.push({ id: `f${f + 1}-${i + 1}`, fecha: f + 1, local, visitante, dia });
    }
    // Orden de los partidos en la noche: el de quien tiene `alFinal` va entre los 2 últimos.
    // Solo cambia el orden que se muestra; el id de cada partido (y su resultado) no cambia.
    const tarde = partidos.findIndex((p) => jugador(p.local).alFinal || jugador(p.visitante).alFinal);
    if (tarde > -1 && tarde < partidos.length - 2) partidos.push(...partidos.splice(tarde, 1));
    fechas.push({ numero: f + 1, dia, partidos });
    ronda = [ronda[0], ronda[n - 1], ...ronda.slice(1, n - 1)];
  }
  return fechas;
}

export const partidoPorId = (id) => fixture().flatMap((f) => f.partidos).find((p) => p.id === id);

// Tabla: puntos, después diferencia de gol, goles a favor y orden de inscripción.
export function tabla(resultados) {
  const filas = Object.fromEntries(
    LIGA.jugadores.map((j, i) => [j.id, { ...j, orden: i, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, dg: 0, pts: 0 }])
  );
  for (const p of fixture().flatMap((f) => f.partidos)) {
    const r = resultados[p.id];
    if (!r) continue;
    const l = filas[p.local];
    const v = filas[p.visitante];
    l.pj++; v.pj++;
    l.gf += r.gl; l.gc += r.gv; v.gf += r.gv; v.gc += r.gl;
    if (r.gl > r.gv) { l.pg++; v.pp++; }
    else if (r.gl < r.gv) { v.pg++; l.pp++; }
    else { l.pe++; v.pe++; }
  }
  const { ganado, empatado, perdido } = LIGA.puntos;
  return Object.values(filas)
    .map((f) => ({ ...f, dg: f.gf - f.gc, pts: f.pg * ganado + f.pe * empatado + f.pp * perdido }))
    .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || a.orden - b.orden);
}

export const rondasCopa = () => COPA_IG.rondas.map((r) => ({ ...r, dia: sumarDias(r.fecha, 0) }));
export const rondasCopaLiga = () => COPA_LIGA.rondas.map((r) => ({ ...r, dia: sumarDias(r.fecha, 0) }));

export const textoDia = (d) => `${d.dia[0].toUpperCase()}${d.dia.slice(1)} ${d.numero} de ${d.mes}`;
