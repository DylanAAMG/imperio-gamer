import { neon } from "@neondatabase/serverless";
import { TORNEOS } from "../../torneos/datos.js";

let driver = null;
let esquemaListo = null;

// Permite usar otra base en desarrollo local (ver scripts/dev.mjs).
export function usarDriver(d) {
  driver = d;
  esquemaListo = null;
}

function obtenerDriver() {
  if (driver) return driver;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    const e = new Error("Falta DATABASE_URL");
    e.sinBase = true;
    throw e;
  }
  const sql = neon(url);
  driver = (texto, params = []) => sql.query(texto, params);
  return driver;
}

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS torneo_cupos (
     torneo_id text PRIMARY KEY,
     anotados integer NOT NULL DEFAULT 0 CHECK (anotados >= 0)
   )`,
  `CREATE TABLE IF NOT EXISTS inscripciones (
     id bigserial PRIMARY KEY,
     torneo_id text NOT NULL REFERENCES torneo_cupos (torneo_id),
     participante text NOT NULL,
     nombre text NOT NULL,
     whatsapp text NOT NULL,
     email text NOT NULL,
     jugadores jsonb NOT NULL DEFAULT '[]',
     creado_en timestamptz NOT NULL DEFAULT now()
   )`,
  `ALTER TABLE inscripciones ADD COLUMN IF NOT EXISTS discord text`,
  `ALTER TABLE inscripciones ADD COLUMN IF NOT EXISTS rango text`,
  `ALTER TABLE inscripciones ALTER COLUMN email DROP NOT NULL`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_participante ON inscripciones (torneo_id, lower(participante))`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_email ON inscripciones (torneo_id, email)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_whatsapp ON inscripciones (torneo_id, whatsapp)`,
  `CREATE TABLE IF NOT EXISTS liga_resultados (
     liga_id text NOT NULL,
     partido_id text NOT NULL,
     gl integer NOT NULL CHECK (gl BETWEEN 0 AND 99),
     gv integer NOT NULL CHECK (gv BETWEEN 0 AND 99),
     actualizado timestamptz NOT NULL DEFAULT now(),
     PRIMARY KEY (liga_id, partido_id)
   )`,
];

async function prepararEsquema() {
  const q = obtenerDriver();
  for (const s of ESQUEMA) await q(s);
  for (const t of TORNEOS) {
    await q(`INSERT INTO torneo_cupos (torneo_id) VALUES ($1) ON CONFLICT DO NOTHING`, [t.id]);
  }
}

export async function consulta(texto, params = []) {
  const q = obtenerDriver();
  esquemaListo ??= prepararEsquema().catch((e) => {
    esquemaListo = null;
    throw e;
  });
  await esquemaListo;
  return q(texto, params);
}

export async function leerCupos() {
  const filas = await consulta(`SELECT torneo_id, anotados FROM torneo_cupos`);
  return Object.fromEntries(filas.map((f) => [f.torneo_id, Number(f.anotados)]));
}

// Una sola sentencia: el contador y la inscripción se guardan juntos o no se
// guarda nada. El UPDATE bloquea la fila del torneo, así que dos personas no
// pueden quedarse con el último lugar al mismo tiempo. Devuelve null si no hay lugar.
export async function inscribir(t, d) {
  const filas = await consulta(
    `WITH lugar AS (
       UPDATE torneo_cupos SET anotados = anotados + 1
       WHERE torneo_id = $1 AND anotados < $2::int
       RETURNING anotados
     )
     INSERT INTO inscripciones (torneo_id, participante, nombre, whatsapp, email, jugadores, discord, rango)
     SELECT $1, $3::text, $4::text, $5::text, $6::text, $7::jsonb, $8::text, $9::text FROM lugar
     RETURNING id, (SELECT anotados FROM lugar) AS puesto`,
    [
      t.id,
      t.cupos ?? 2147483647, // sin límite
      d.participante,
      d.nombre,
      d.whatsapp,
      d.email || null,
      JSON.stringify(d.jugadores),
      d.discord || null,
      d.rango || null,
    ]
  );
  return filas[0] ? Number(filas[0].puesto) : null;
}

export async function listarInscripciones() {
  return consulta(
    `SELECT id, torneo_id, participante, nombre, whatsapp, email, jugadores, discord, rango, creado_en
     FROM inscripciones ORDER BY torneo_id, creado_en`
  );
}

// Borra la inscripción y libera su lugar en la misma sentencia.
export async function borrarInscripcion(id) {
  const filas = await consulta(
    `WITH borrada AS (DELETE FROM inscripciones WHERE id = $1 RETURNING torneo_id)
     UPDATE torneo_cupos SET anotados = anotados - 1
     WHERE torneo_id IN (SELECT torneo_id FROM borrada)
     RETURNING torneo_id`,
    [id]
  );
  return filas.length > 0;
}


// Resultados de la liga: uno por partido.
export async function leerResultados(ligaId) {
  const filas = await consulta(`SELECT partido_id, gl, gv FROM liga_resultados WHERE liga_id = $1`, [ligaId]);
  return Object.fromEntries(filas.map((f) => [f.partido_id, { gl: Number(f.gl), gv: Number(f.gv) }]));
}

export async function guardarResultado(ligaId, partidoId, gl, gv) {
  await consulta(
    `INSERT INTO liga_resultados (liga_id, partido_id, gl, gv) VALUES ($1, $2, $3, $4)
     ON CONFLICT (liga_id, partido_id) DO UPDATE SET gl = EXCLUDED.gl, gv = EXCLUDED.gv, actualizado = now()`,
    [ligaId, partidoId, gl, gv]
  );
}

export async function borrarResultado(ligaId, partidoId) {
  await consulta(`DELETE FROM liga_resultados WHERE liga_id = $1 AND partido_id = $2`, [ligaId, partidoId]);
}
