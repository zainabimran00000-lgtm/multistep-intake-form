# Multi-Step Intake Form

A responsive, animated multi-step form built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, no dependencies. Just open `index.html` in a browser.

**[Live Demo Screenshot / GIF here]**

## Features

- **4-step guided flow** — Contact → Project Details → Budget & Timeline → Review & Submit
- **Dynamic progress indicators** — an animated top progress bar plus a step rail with a filling connector line and checkmark states
- **Client-side validation** — required-field checks, email format validation, and inline error messages before advancing
- **Live summary review** — a final read-only summary compiled from all previous answers before submission
- **Autosave** — form progress (including which step you're on) is saved to `localStorage` on every change and restored automatically on page reload, so users never lose their progress
- **Smooth CSS transitions** — direction-aware slide/fade animations between steps, with `prefers-reduced-motion` support
- **Fully responsive** — the side step-rail collapses into a compact top bar on mobile

## Tech Stack

- HTML5
- CSS3 (custom properties, CSS Grid/Flexbox, keyframe animations)
- Vanilla JavaScript (ES6+, no libraries)
- Google Fonts (Fraunces, Inter, JetBrains Mono)

## Project Structure

```
multistep-intake-form/
├── index.html      # Markup and form structure
├── style.css        # Design tokens, layout, animations
├── script.js        # Step logic, validation, autosave
└── README.md
```

## Getting Started

No installation required.

```bash
git clone https://github.com/<your-username>/multistep-intake-form.git
cd multistep-intake-form
open index.html   # or just double-click the file
```

## Customization

- **Steps/fields**: edit the `<section class="step-panel">` blocks in `index.html` and update `requiredByStep` / `validators` in `script.js` to match.
- **Colors/type**: all design tokens are CSS custom properties at the top of `style.css` (`:root { ... }`).
- **Backend submission**: `submitForm()` in `script.js` currently simulates a submit. Replace it with a `fetch()` call to your API endpoint to persist real data.

## License

MIT — free to use, modify, and distribute.
