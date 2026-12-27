# Ganit Path

A free maths course that starts after Std 7 and goes up to the maths behind machine learning and deep learning. Built with Next.js and TypeScript.

- **16 modules, 144 topics.** Core math runs from algebra to calculus and discrete maths. Math for ML and DL runs from vectors to transformers.
- **Daily practice** mixes one new topic with reviews that are due.
- **Every question is generated**, marked on the spot and explained step by step, with hints when you want them.
- **Skill map** shows what each topic needs. Pick one as a goal and new topics are chosen to get you there.
- **Mixed quizzes, a mistakes list, a placement check** and progress compared module by module.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
```

```sh
npm test           # questions, marking, maths and scheduling
npm run typecheck
npm run build
```

Every page is static. Progress stays in the browser until you sign in with Google, and then syncs between devices through Supabase.

## Sign-in and sync

All my small apps share one Supabase project (`personal-apps`) and one Google login (`Personal web apps`, in the Google Cloud project `personal-apps-519008`). Each app has its own rows in one table, keyed by person and app id. Row level security lets people reach only their own rows.

- `.env` holds three public values. There is no secret anywhere: Google's button returns a signed token, and Supabase checks it.
- To run the app on a new address, add it to the Google client's authorised JavaScript origins.
- The table is in `supabase/migrations`.
- Remove the values from `.env` and the app works without accounts.

Two devices can work offline and sync later. Changes are merged against the last synced copy, so answers given on both are counted once each.

## How the code is organised

`src/app` holds only routes. The rest is in `src/modules`:

| Module | What it does |
| --- | --- |
| `curriculum` | The course: one file per module in `topics/`, question helpers in `lib/`, the prerequisite graph, and how much each topic practises the ones under it |
| `grading` | Reads typed maths and marks it |
| `scheduler` | Pure functions: what an answer changes, what to ask next, quizzes, placement |
| `progress` | The saved state, its Zustand store, merging and backups |
| `cloud` | Google sign-in, the shared table and the sync loop. The same in every app except for the id in `config.ts` |
| `account` | Ties `cloud` to this app's progress, and the account page |
| `lesson` | Lesson layout and maths rendering, on the server or in the browser |
| `practice` | The question card and the sessions that use it |
| `map` | Module pages and the skill map |
| `insights` | The progress page |
| `ui` | Shell and small shared parts |

`curriculum`, `grading` and `scheduler` don't use React, so they can be tested and reused on their own. To reuse sign-in and sync in another app, copy `cloud`, change its app id and write a `merge` function.

## Add a topic

Open a file in `src/modules/curriculum/topics` and call `T`:

```ts
T('id', 'Name', ['prerequisite'],
  R`The idea, with $inline$ and @@display@@ maths.`,
  R`A common mistake.`,
  R`Where ML uses it.`,
  null, // or () => plot({ ... })
  [
    () => { const a = ri(2, 9); return N(R`Work out $${a} + 1$`, a + 1, [R`$${a} + 1 = ${a + 1}$`]); },
    // harder questions follow
  ]);
```

`N` takes a number, `X` an expression, `M` a matrix, `S` several values and `C` a choice. `npm test` tries each generator 250 times.

## How learning works

- Four right answers pass a topic. A miss takes one back, and an answer after a hint doesn't count.
- [FSRS](https://github.com/open-spaced-repetition/ts-fsrs) sets each review for when you'd still have about a 90% chance of remembering.
- Reviewing a harder topic also refreshes the simpler ones inside it, by a set fraction. The review that clears the most others comes first.
- Forgetting a skill brings forward the topics that rest on it. Two missed reviews in a row send a topic back to learning.

## What it borrows

Ideas only. All lessons and questions here are original.

| Project | Licence | Idea used here |
| --- | --- | --- |
| [Mathua](https://github.com/mathua-com/mathua) | MIT code, some lessons non-commercial | FSRS reviews, regular mixed quizzes |
| [OATutor](https://github.com/CAHLR/OATutor) | MIT code, CC BY 4.0 content | Hints one step at a time |
| [Open Mastery](https://github.com/bxxd/open-mastery) | MIT engine, CC BY-SA 4.0 graph | Weighted links between topics |
| [Mastery Math](https://github.com/skp-006/mastery-math) | None stated | A failed review affects related topics |
| [Math Academy's FIRe](https://www.justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures) | Published description | Credit flowing down to simpler topics |

The link weights are hand-set estimates, not measured from learners.

The first version, a single static page, is in the history at `fa9c0f6`.
