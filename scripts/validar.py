#!/usr/bin/env python3
"""Valida todos los JSON de data/partidos/ contra el esquema y muestra el calorímetro."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
PARTIDOS_DIR = DATA_DIR / "partidos"

AMBITOS = {"nacional", "autonomico"}
AREAS = {
    "Economía",
    "Fiscalidad",
    "Empleo",
    "Vivienda",
    "Sanidad",
    "Educación",
    "Pensiones",
    "Energía y medio ambiente",
    "Inmigración",
    "Seguridad y justicia",
    "Instituciones",
    "Modelo territorial",
    "Igualdad y sociedad",
    "Exterior y defensa",
    "Campo y mundo rural",
}
INSTRUMENTOS = {
    "decreto-ley",
    "real-decreto",
    "presupuestos",
    "ley-ordinaria",
    "ley-organica",
    "reforma-constitucional",
    "acuerdo-ccaa",
    "normativa-ue",
    "gestion-administrativa",
}
COSTE_TIPOS = {"gasto", "menor-ingreso", "ahorro", "mas-ingreso", "neutro", "desconocido"}
COSTE_FUENTES = {"partido", "estimacion-independiente", "estimacion-propia", "sin-datos"}
CRED_KEYS = ("concrecion", "financiacion", "historial", "respaldo_tecnico")
FAC_KEYS = ("marco_legal", "apoyo_parlamentario", "coste_fiscal", "complejidad_ejecucion")


def score_dim(obj: dict, keys: tuple[str, ...], ctx: str, errors: list[str]) -> float:
    total = 0
    for k in keys:
        val = obj.get(k)
        if not isinstance(val, int) or isinstance(val, bool) or not (0 <= val <= 5):
            errors.append(f"{ctx}.{k}: debe ser entero 0-5 (recibido {val!r})")
        else:
            total += val
    if not isinstance(obj.get("justificacion"), str) or not obj["justificacion"].strip():
        errors.append(f"{ctx}.justificacion: obligatoria")
    return total * 5.0


def validate_party(path: Path, errors: list[str]) -> tuple[str, str, int, float, float]:
    data = json.loads(path.read_text(encoding="utf-8"))
    pid = data.get("id")
    if pid != path.stem:
        errors.append(f"{path.name}: id {pid!r} no coincide con el nombre de archivo")
    if data.get("ambito") not in AMBITOS:
        errors.append(f"{pid}: ambito inválido {data.get('ambito')!r}")
    for field in ("siglas", "nombre", "candidato", "ideologia", "color", "resumen", "actualizado"):
        if not isinstance(data.get(field), str) or not data[field].strip():
            errors.append(f"{pid}: falta {field}")
    prog = data.get("programa") or {}
    for field in ("titulo", "fecha", "url"):
        if not isinstance(prog.get(field), str) or not prog[field].strip():
            errors.append(f"{pid}: falta programa.{field}")

    medidas = data.get("medidas")
    if not isinstance(medidas, list) or not medidas:
        errors.append(f"{pid}: medidas debe ser una lista no vacía")
        return pid or path.stem, data.get("siglas", "?"), 0, 0.0, 0.0

    seen_ids: set[str] = set()
    creds: list[float] = []
    facs: list[float] = []

    for m in medidas:
        mid = m.get("id", "?")
        ctx = f"{pid}/{mid}"
        if mid in seen_ids:
            errors.append(f"{ctx}: id duplicado")
        seen_ids.add(mid)
        if m.get("area") not in AREAS:
            errors.append(f"{ctx}: area inválida {m.get('area')!r}")
        if m.get("instrumento") not in INSTRUMENTOS:
            errors.append(f"{ctx}: instrumento inválido {m.get('instrumento')!r}")
        for field in ("titulo", "descripcion", "como"):
            if not isinstance(m.get(field), str) or not m[field].strip():
                errors.append(f"{ctx}: falta {field}")
        if not isinstance(m.get("afecta_a"), list) or not m["afecta_a"]:
            errors.append(f"{ctx}: afecta_a debe ser lista no vacía")
        imp = m.get("impacto") or {}
        if not isinstance(imp.get("beneficiados"), str) or not imp["beneficiados"].strip():
            errors.append(f"{ctx}: falta impacto.beneficiados")
        plazo = m.get("plazo") or {}
        if not isinstance(plazo.get("texto"), str) or not plazo["texto"].strip():
            errors.append(f"{ctx}: falta plazo.texto")
        coste = m.get("coste") or {}
        if coste.get("tipo") not in COSTE_TIPOS:
            errors.append(f"{ctx}: coste.tipo inválido {coste.get('tipo')!r}")
        if coste.get("fuente") not in COSTE_FUENTES:
            errors.append(f"{ctx}: coste.fuente inválido {coste.get('fuente')!r}")
        if not isinstance(coste.get("texto"), str) or not coste["texto"].strip():
            errors.append(f"{ctx}: falta coste.texto")

        cal = m.get("calorimetro") or {}
        c_score = score_dim(cal.get("credibilidad") or {}, CRED_KEYS, f"{ctx}.credibilidad", errors)
        f_score = score_dim(cal.get("facilidad") or {}, FAC_KEYS, f"{ctx}.facilidad", errors)
        creds.append(c_score)
        facs.append(f_score)

        fuentes = m.get("fuentes")
        if not isinstance(fuentes, list) or not fuentes:
            errors.append(f"{ctx}: debe incluir al menos una fuente")
        else:
            for f in fuentes:
                if not f.get("url", "").startswith(("http://", "https://")):
                    errors.append(f"{ctx}: URL de fuente inválida {f.get('url')!r}")

    return pid, data["siglas"], len(medidas), sum(creds) / len(creds), sum(facs) / len(facs)


def main() -> int:
    index = json.loads((DATA_DIR / "partidos.json").read_text(encoding="utf-8"))
    listed = index.get("partidos", [])
    errors: list[str] = []
    rows = []

    for pid in listed:
        path = PARTIDOS_DIR / f"{pid}.json"
        if not path.exists():
            errors.append(f"Falta archivo {path.relative_to(ROOT)}")
            continue
        rows.append(validate_party(path, errors))

    disk_ids = {p.stem for p in PARTIDOS_DIR.glob("*.json")}
    extra = disk_ids - set(listed)
    if extra:
        errors.append(f"Archivos en data/partidos/ no listados en partidos.json: {sorted(extra)}")

    print(f"{'Partido':<24} {'Medidas':>7} {'Credib.':>8} {'Facilid.':>9} {'Global':>8}")
    print("-" * 60)
    total_m = 0
    for _, siglas, n, c, f in rows:
        total_m += n
        print(f"{siglas:<24} {n:>7} {c:>7.1f} {f:>8.1f} {(c + f) / 2:>7.1f}")
    print("-" * 60)
    print(f"Total: {len(rows)} partidos, {total_m} medidas.")

    if errors:
        print("\nERRORES:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1
    print("\nOK: todos los datos cumplen el esquema.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
