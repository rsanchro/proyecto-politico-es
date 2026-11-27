# Metodología del calorímetro

El **calorímetro** resume dos cosas para cada medida:

- **Credibilidad**: hasta qué punto la promesa está definida, financiada y respaldada por el historial del partido y por datos técnicos.
- **Facilidad de ejecución**: qué obstáculos legales, parlamentarios, presupuestarios y administrativos tendría que superar un Gobierno para aplicarla.

Cada dimensión se calcula a partir de **4 criterios puntuados de 0 a 5**. La suma (0–20) se convierte a una escala de 0 a 100. El **índice global** de una medida es la media de ambas dimensiones. El índice de un partido es la media de sus medidas.

| Escala | Temperatura | Lectura |
|---|---|---|
| 0–24 | 🧊 Fría | Muy poco creíble / muy difícil |
| 25–44 | 🔵 Templada-fría | Dudosa / difícil |
| 45–64 | 🟡 Templada | Posible con condiciones |
| 65–84 | 🟠 Caliente | Creíble / asequible |
| 85–100 | 🔴 Al rojo | Muy creíble / muy fácil |

## Credibilidad (0–5 en cada criterio)

| Criterio | 0 | 3 | 5 |
|---|---|---|---|
| `concrecion` | Declaración genérica, sin cifras ni plazos | Cifra **o** plazo concretos | Cifras, plazos, instrumento y destinatarios definidos |
| `financiacion` | No se dice cómo se paga (y cuesta mucho) | Fuente de financiación vaga | Financiación explicada y cuadrada, o la medida no tiene coste |
| `historial` | El partido votó/actuó en contra o incumplió lo mismo antes | Sin historial relevante | Lo aplicó cuando gobernó o lo apoyó con votos de forma coherente |
| `respaldo_tecnico` | Contradice a organismos (AIReF, Banco de España, CE, expertos) | Debate técnico abierto | Avalada por evidencia u organismos independientes |

## Facilidad de ejecución (0–5 en cada criterio)

| Criterio | 0 | 3 | 5 |
|---|---|---|---|
| `marco_legal` | Requiere reforma constitucional agravada o choca con el Derecho UE | Ley orgánica o competencia compartida con CCAA | Basta un decreto, una orden o los Presupuestos |
| `apoyo_parlamentario` | Necesita mayorías que hoy ningún bloque reúne (3/5, 2/3) | Necesita mayoría absoluta con socios | Mayoría simple o solo el Gobierno |
| `coste_fiscal` | > 10.000 M€/año sin financiar | 1.000–5.000 M€/año | Coste nulo o < 250 M€/año, o genera ingresos |
| `complejidad_ejecucion` | Varios años, muchas administraciones, capacidad que no existe | 1–2 años, coordinación con CCAA | Aplicación inmediata por una sola administración |

## Reglas para quien añade datos

1. **Cita siempre la fuente**: el programa oficial del partido y, si existe, una estimación independiente del coste (AIReF, Fedea, Funcas, Banco de España, prensa con datos).
2. Si el partido **no da coste**, la estimación propia se marca como `"fuente": "estimacion-propia"` y se explica en `nota`.
3. Puntúa **la medida, no el partido ni su ideología**. Una medida de cualquier color con cifras, financiación y una vía legal sencilla debe puntuar alto.
4. Usa los mismos criterios para todos. Justifica las puntuaciones en una frase dentro de `justificacion`.
5. El calorímetro **no evalúa si una medida es buena o mala**, solo si es concreta, creíble y viable.

> El calorímetro es una herramienta orientativa con un componente de juicio. Siempre se acompaña de la justificación y de las fuentes para que cualquiera pueda discrepar con argumentos (abre un *issue*).
