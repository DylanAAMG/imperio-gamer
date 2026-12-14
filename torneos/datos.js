// Datos de los torneos. Lo usan la página y la API: se edita solo acá.
// `detalles`: cada texto se muestra como un renglón en la página del torneo.
// `cierre`: momento en que se cierra la inscripción (hora de Argentina).
// `cupos: null` = sin límite de anotados.
// tipo "jugador": cada persona se anota sola y los equipos los arma la organización.
// Los torneos que se sacan de esta lista dejan de verse, pero sus inscripciones quedan en la base.

export const RANGOS = ["Hierro", "Bronce", "Plata", "Oro", "Platino", "Diamante", "Ascendente", "Inmortal", "Radiante"];

// Para abrir un torneo nuevo, agregalo acá (ver el historial de GitHub para ejemplos con equipos o individuales).
export const TORNEOS = [];

export const buscarTorneo = (id) => TORNEOS.find((t) => t.id === id);
export const estaAbierto = (t, ahora = new Date()) => ahora < new Date(t.cierre);
