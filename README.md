# Physics@Rosmini

Revision labs for NCEA Level 2 and 3 physics.

## Run it

```
npm ci
npm run dev
```

The site is served under `/PhysicsAtRosmini/`.

## Editing lesson text (for teachers)

Lesson text is in `.mdx` files: Markdown with a few extras. Edit the text, save, and the page updates.

- Headings, bold, lists and tables are ordinary Markdown.
- Maths goes between dollar signs: `$v = f\lambda$` inline, or `$$ ... $$` on its own lines for a displayed formula.
- Shared blocks such as notes, worked examples and formula boxes are written like `<Note>text</Note>`. Copy an existing one to see the form.
- A formula that cannot be read stops the build with the file name, so a typo cannot reach students.

## Before you publish

- `npm test` and `npm run build` both finish without errors.
- Open the lab you changed in a browser: check the formulas, the tabs, the simulation and the phone layout.
- Check light and dark mode.
- Do not rename topic or view ids: students' saved work and old links use them.
