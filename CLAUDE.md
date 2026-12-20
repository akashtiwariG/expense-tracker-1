# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

"Spendly" — a Flask expense tracker built as an incremental, step-by-step learning project. Many pieces are intentionally unimplemented stubs (see `database/db.py` and the placeholder routes in `app.py`), each annotated with the tutorial step that will fill them in. When asked to implement one of these, follow the pattern already established by the sibling routes/files rather than introducing new frameworks or abstractions (e.g. no ORM — raw `sqlite3`, as indicated by the `db.py` stub comments).

## Commands

```bash
pip install -r requirements.txt   # install dependencies
python app.py                     # run dev server at http://localhost:5001 (debug=True)
pytest                            # run tests (pytest-flask is installed; no tests exist yet)
```

There is no build step, linter, or frontend bundler configured — plain Jinja2 templates, hand-written CSS, and a single vanilla JS file.

## Architecture

- **`app.py`** — the entire Flask app: route definitions only, no app factory/blueprints. Implemented routes (`/`, `/register`, `/login`, `/terms`, `/privacy`) call `render_template`. Placeholder routes (`/logout`, `/profile`, `/expenses/add`, `/expenses/<id>/edit`, `/expenses/<id>/delete`) return plain strings and are explicitly marked as not-yet-implemented — do not treat their current string returns as intended final behavior.
- **`database/db.py`** — currently empty; intended to hold `get_db()` (SQLite connection with `row_factory` and foreign keys enabled), `init_db()` (`CREATE TABLE IF NOT EXISTS` statements), and `seed_db()` (sample data for development). The resulting file is `expense_tracker.db` at the repo root (git-ignored).
- **`templates/base.html`** — shared layout all pages extend via `{% extends "base.html" %}`. Defines blocks: `title`, `head`, `content`, `scripts`. Includes the navbar/footer and loads `static/css/style.css` and `static/js/main.js` globally — page-specific CSS/JS is added per-template via the `head`/`scripts` blocks (see `landing.html` pulling in `landing.css`).
- **`static/css/style.css`** — global styles (nav, footer, auth forms, shared design tokens). **`static/css/landing.css`** — landing-page-only styles, loaded only on that page.
- Auth routes (`/register`, `/login`) render forms but have no backend submit handling wired up yet (no POST handler in `app.py`) — this is pending the `database/db.py` implementation.
