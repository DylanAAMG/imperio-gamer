// Datos de los torneos. Lo usan la página y la API: se edita solo acá.
// `detalles`: cada texto se muestra como un renglón en la página del torneo.
// `cierre`: momento en que se cierra la inscripción (hora de Argentina).
// `cupos: null` = sin límite de anotados.
// tipo "jugador": cada persona se anota sola y los equipos los arma la organización.
// Los torneos que se sacan de esta lista dejan de verse, pero sus inscripciones quedan en la base.

export const RANGOS = ["Hierro", "Bronce", "Plata", "Oro", "Platino", "Diamante", "Ascendente", "Inmortal", "Radiante"];

export const TORNEOS = [
  {
    id: "valorant-individual",
    juego: "Valorant",
    titulo: "Valorant",
    tipo: "jugador",
    cupos: null,
    fecha: "2026-12-08",
    dia: "Martes",
    numero: 8,
    mes: "diciembre",
    formato: "Inscripción individual: los equipos los armamos nosotros",
    cierre: "2026-12-08T20:00:00-03:00",
    detalles: ["Martes 8 de diciembre, 20 hs.", "Te anotás solo y te asignamos un equipo de 5."],
  },
];

export const buscarTorneo = (id) => TORNEOS.find((t) => t.id === id);
export const estaAbierto = (t, ahora = new Date()) => ahora < new Date(t.cierre);
