// Liga FIFA 26, temporada 1. Lo usan la página pública, el panel y la API.
// Para cambiar un nombre (por ejemplo, cuando entre el jugador 10), se edita solo `nombre`:
// el `id` no se toca, así se mantienen el fixture y los resultados.

export const LIGA = {
  id: "fifa26-t1",
  nombre: "Liga FIFA 26",
  inicio: "2026-12-21", // lunes de la fecha 1
  hora: "20 hs",
  partidosLunes: 3, // el resto de la fecha se juega el martes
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
    { id: "j7", nombre: "LamineYamalForWin" },
    { id: "j8", nombre: "Mateo Mayoral" },
    { id: "j9", nombre: "|DGN|" },
    { id: "j10", nombre: "A confirmar", pendiente: true },
  ],
};

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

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
    const lunes = sumarDias(LIGA.inicio, f * 7);
    const martes = sumarDias(LIGA.inicio, f * 7 + 1);
    const partidos = [];
    for (let i = 0; i < n / 2; i++) {
      let [local, visitante] = [ronda[i], ronda[n - 1 - i]];
      if (i === 0 && f % 2) [local, visitante] = [visitante, local];
      const fecha = i < LIGA.partidosLunes ? lunes : martes;
      partidos.push({ id: `f${f + 1}-${i + 1}`, fecha: f + 1, local, visitante, dia: fecha });
    }
    fechas.push({ numero: f + 1, lunes, martes, partidos });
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

export const textoDia = (d) => `${d.dia[0].toUpperCase()}${d.dia.slice(1)} ${d.numero} de ${d.mes}`;
