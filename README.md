# Ganit Path

A maths course in the spirit of Math Academy, starting after Std 7 and going up to the maths behind machine learning and deep learning.

- **Core math** (45 topics): algebra, equations, functions, trigonometry, statistics, calculus
- **Math for ML and DL** (44 topics): vectors, matrices, eigenvalues, gradients, probability, losses, backpropagation, attention
- Daily practice with spaced review, a topic map, a placement check and section-by-section progress

## Run it

```sh
npm start
```

Plain HTML, CSS and JavaScript with no build step. KaTeX and the fonts load from a CDN.

## Test it

```sh
npm install
npm test
```

`tests/generators.js` runs every question generator and checks that its own answer is marked correct. `tests/maths.js` re-evaluates solution steps and answers numerically.

## Files

| File | What it holds |
| --- | --- |
| `core.js` | Helpers, graph drawing and the Core math topics |
| `ml.js` | The Math for ML and DL topics |
| `check.js` | Reads typed maths and marks answers |
| `app.js` | Screens, learning rules and saved progress |
| `style.css` | Styles, light and dark |

## Add a topic

Call `T(...)` inside a section in `core.js` or `ml.js`:

```js
T(id, name, prerequisites, idea, watchOut, whereItIsUsed, figure, [generators])
```

Prerequisites must be defined earlier. Generators go from easy to hard, and each returns a question, its answer and the solution steps. Inside the text, `$...$` is inline maths and `@@...@@` is display maths.

## How progress is saved

As a Claude artifact, progress is saved to the viewer's Claude account. Anywhere else it stays in that browser's local storage.

## Learning rules

- Four right answers pass a topic. A miss takes one back.
- A passed topic returns after 1 day, then at growing gaps.
- Two missed reviews in a row send it back to learning.
