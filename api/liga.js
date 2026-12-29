import { LIGA, RESULTADOS_CARGADOS, partidoPorId } from "../ligas/liga.js";
import { autorizado, esperaPorClaveIncorrecta } from "./_lib/auth.js";
import { borrarResultado, guardarResultado, leerResultados } from "./_lib/db.js";
import { leerJson, responder, responderErrorDeBase } from "./_lib/http.js";

const gol = (v) => (Number.isInteger(v) && v >= 0 && v <= 99 ? v : null);

export default async function handler(req, res) {
  try {
    if (req.method === "GET") return responder(res, 200, { resultados: { ...RESULTADOS_CARGADOS, ...(await leerResultados(LIGA.id)) } });
    if (req.method !== "PUT" && req.method !== "DELETE") return responder(res, 405, { error: "Método no permitido" });

    if (!autorizado(req)) {
      await esperaPorClaveIncorrecta();
      return responder(res, 401, { error: "Contraseña incorrecta." });
    }

    if (req.method === "DELETE") {
      const id = new URL(req.url, "http://local").searchParams.get("partido") ?? "";
      if (!partidoPorId(id)) return responder(res, 404, { error: "Ese partido no existe." });
      await borrarResultado(LIGA.id, id);
      return responder(res, 200, { ok: true });
    }

    let cuerpo;
    try {
      cuerpo = await leerJson(req);
    } catch {
      return responder(res, 400, { error: "No se pudo leer el resultado." });
    }
    if (!partidoPorId(cuerpo.partido)) return responder(res, 404, { error: "Ese partido no existe." });
    const gl = gol(cuerpo.gl);
    const gv = gol(cuerpo.gv);
    if (gl === null || gv === null) return responder(res, 422, { error: "Los goles tienen que ser números de 0 a 99." });
    await guardarResultado(LIGA.id, cuerpo.partido, gl, gv);
    responder(res, 200, { ok: true });
  } catch (e) {
    responderErrorDeBase(res, e);
  }
}
