# Esquema de datos

Un archivo por partido en `data/partidos/<id>.json` (UTF-8, JSON válido, sin comentarios). El listado de partidos está en `data/partidos.json`.

```json
{
  "id": "pp",
  "siglas": "PP",
  "nombre": "Partido Popular",
  "candidato": "Alberto Núñez Feijóo",
  "ambito": "nacional",
  "ideologia": "Centroderecha liberal-conservador",
  "color": "#1E4B8F",
  "programa": {
    "titulo": "La Reconstrucción Nacional",
    "fecha": "2026-11-10",
    "url": "https://..."
  },
  "resumen": "Dos o tres frases neutrales con las prioridades del programa.",
  "actualizado": "2026-11-27",
  "medidas": [
    {
      "id": "pp-01",
      "area": "Economía",
      "titulo": "Frase corta (máx. 90 caracteres)",
      "descripcion": "Qué propone exactamente, 1-3 frases.",
      "como": "Cómo se conseguiría: instrumento, pasos y quién debe aprobarlo.",
      "instrumento": "ley-ordinaria",
      "afecta_a": ["Jóvenes de 18 a 35 años", "Hacienda"],
      "impacto": {
        "beneficiados": "Quién gana y cuánto, si se sabe.",
        "perjudicados": "Quién pierde o paga, si aplica. Cadena vacía si nadie claro."
      },
      "plazo": { "texto": "Primer año de legislatura", "meses_min": 6, "meses_max": 12 },
      "coste": {
        "texto": "≈ 2.000 M€/año en menor recaudación",
        "millones_anuales_min": 1500,
        "millones_anuales_max": 2500,
        "tipo": "menor-ingreso",
        "fuente": "estimacion-independiente",
        "nota": "Explicación breve de la cifra y de dónde sale."
      },
      "calorimetro": {
        "credibilidad": {
          "concrecion": 4, "financiacion": 1, "historial": 3, "respaldo_tecnico": 2,
          "justificacion": "Una frase."
        },
        "facilidad": {
          "marco_legal": 4, "apoyo_parlamentario": 3, "coste_fiscal": 3, "complejidad_ejecucion": 4,
          "justificacion": "Una frase."
        }
      },
      "fuentes": [
        { "titulo": "Programa electoral PP 2026, p. 12", "url": "https://..." }
      ]
    }
  ]
}
```

## Valores permitidos

- `ambito`: `nacional` | `autonomico`
- `area`: `Economía` · `Fiscalidad` · `Empleo` · `Vivienda` · `Sanidad` · `Educación` · `Pensiones` · `Energía y medio ambiente` · `Inmigración` · `Seguridad y justicia` · `Instituciones` · `Modelo territorial` · `Igualdad y sociedad` · `Exterior y defensa` · `Campo y mundo rural`
- `instrumento`: `decreto-ley` · `real-decreto` · `presupuestos` · `ley-ordinaria` · `ley-organica` · `reforma-constitucional` · `acuerdo-ccaa` · `normativa-ue` · `gestion-administrativa`
- `coste.tipo`: `gasto` · `menor-ingreso` · `ahorro` · `mas-ingreso` · `neutro` · `desconocido`
- `coste.fuente`: `partido` · `estimacion-independiente` · `estimacion-propia` · `sin-datos`
- `millones_anuales_*`: número (negativo = ahorro o más ingresos) o `null` si es imposible estimar. Para inversiones plurianuales, prorratea por año e indícalo en `nota`.
- Puntuaciones del calorímetro: enteros 0–5 según [METODOLOGIA.md](../METODOLOGIA.md).
