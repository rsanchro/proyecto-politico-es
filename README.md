# Proyecto Político ES

Comparador abierto de los programas electorales de los principales partidos políticos españoles para las **elecciones generales del 29 de noviembre de 2026**.

Cada propuesta recoge:
- **Qué propone** (descripción neutral basada en el programa oficial).
- **Cómo se conseguiría** (instrumento legal, trámites y mayorías necesarias).
- **A quién afecta** (colectivos, beneficiados y costes/perjudicados).
- **Cuánto tardaría** (plazo estimado en meses).
- **Cuánto costaría** (gasto, menor ingreso o ahorro anual, con fuente y nota explicativa).
- **Calorímetro** (escala 0–100 de **credibilidad** y **facilidad de ejecución**, desglosado en 8 criterios).

## Resumen del calorímetro (13 partidos · 100 medidas)

| Partido | Ámbito | Medidas | Credibilidad | Facilidad | Global |
|---|---|---:|---:|---:|---:|
| Coalición Canaria (CC) | Autonómico | 6 | 90.0 | 71.7 | **80.8** |
| Democracia 21 | Estatal | 8 | 78.1 | 66.9 | **72.5** |
| PNV | Autonómico | 6 | 75.8 | 65.8 | **70.8** |
| PSOE | Estatal | 10 | 71.0 | 55.5 | **63.2** |
| PP | Estatal | 10 | 62.5 | 61.0 | **61.8** |
| Sumar (Frente Amplio) | Estatal | 10 | 70.5 | 51.5 | **61.0** |
| EH Bildu | Autonómico | 6 | 67.5 | 46.7 | **57.1** |
| ERC | Autonómico | 6 | 68.3 | 43.3 | **55.8** |
| BNG | Autonómico | 6 | 66.7 | 43.3 | **55.0** |
| Junts | Autonómico | 6 | 67.5 | 41.7 | **54.6** |
| Vox | Estatal | 10 | 57.0 | 50.5 | **53.8** |
| Podemos | Estatal | 8 | 51.9 | 40.0 | **45.9** |
| Se Acabó La Fiesta (SALF) | Estatal | 8 | 43.8 | 38.8 | **41.2** |

> El calorímetro **no valora la ideología ni si una propuesta es deseable**: solo mide concreción, financiación, historial, respaldo técnico, marco legal, apoyo parlamentario, impacto fiscal y complejidad operativa. Consulta todos los criterios en [METODOLOGIA.md](METODOLOGIA.md).

## Estructura del repositorio

```text
proyecto-politico-es/
├── index.html                 # Web interactiva (partidos, comparador, mapa y metodología)
├── assets/
│   ├── styles.css             # Sistema de diseño y termómetros del calorímetro
│   └── app.js                 # Lógica de filtros, tabla ordenable y gráfico SVG
├── data/
│   ├── ESQUEMA.md             # Especificación del formato JSON
│   ├── partidos.json          # Índice de partidos
│   └── partidos/*.json        # Un archivo por partido con sus medidas y fuentes
├── scripts/
│   └── validar.py             # Validador de esquema y resumen del calorímetro
└── METODOLOGIA.md             # Reglas de puntuación del calorímetro
```

## Uso local

No requiere dependencias ni paso de compilación:

```bash
# Validar todos los JSON y ver el resumen del calorímetro
python3 scripts/validar.py

# Abrir la web interactiva en local
python3 -m http.server 8000
# Abre http://localhost:8000 en tu navegador
```

## Cómo contribuir o corregir datos

1. Consulta [data/ESQUEMA.md](data/ESQUEMA.md) y [METODOLOGIA.md](METODOLOGIA.md).
2. Edita el archivo del partido en `data/partidos/<id>.json` citando siempre fuentes verificables.
3. Ejecuta `python3 scripts/validar.py` para verificar que el esquema y las puntuaciones son válidos.
4. Abre un *issue* o *pull request* explicando el cambio.
