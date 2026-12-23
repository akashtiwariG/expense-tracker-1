# Spec: Registration

## Overview
Wires up the `/register` form to actually create accounts. Right now `register.html` renders a full
form (name, email, password) that posts to `/register`, but the Flask route only handles `GET` and
the submit does nothing. This step adds the `POST` handler that validates input, hashes the password,
inserts the user into the `users` table via `database/db.py`, and starts a logged-in session. It is
the first step that makes an account durable and sets up the session mechanism later steps (login,
logout, profile) will reuse.

## Depends on
Step 1 (Database setup) — requires `get_db()`, `init_db()`, and the `users` table to already exist.
Already complete.

## Routes
- `POST /register` — accept the registration form, validate, create the user, start the session, redirect to the dashboard/home — public
- (No change to `GET /register`, which continues to render the empty form)

## Database changes
No database changes. The existing `users` table (`id`, `name`, `email`, `password_hash`, `created_at`)
already has everything registration needs. Verified against `database/db.py:18-28`.

## Templates
- **Create:** none
- **Modify:** `templates/register.html` — no structural change needed; it already renders `{{ error }}`
  when the view passes one. The view will re-render this same template with `error` set when
  validation fails, and with the submitted `name`/`email` re-populated so the user doesn't retype them.

## Files to change
- `app.py` — change `@app.route("/register")` to accept `methods=["GET", "POST"]`; on `POST`, read
  `name`/`email`/`password` from `request.form`, validate, hash the password, insert the user, set
  `session["user_id"]`, and redirect. Needs `request`, `redirect`, `url_for`, and `session` imported
  from `flask`, plus `generate_password_hash` from `werkzeug.security`.

## Files to create
None.

## New dependencies
No new dependencies.

## Rules for implementation
- No SQLAlchemy or ORMs — raw `sqlite3` via `database/db.py`, matching the pattern already used by
  `init_db()`/`seed_db()`.
- Parameterised queries only — never format user input into SQL strings.
- Passwords hashed with `werkzeug.security.generate_password_hash` before insert; never store plaintext.
- Validate on the server even though the form has `required`/`type="email"` attributes client-side
  (those are trivially bypassed).
- Treat a duplicate email as a normal validation error (catch the `UNIQUE` constraint failure, or
  check for an existing row first), not a 500 — re-render `register.html` with `error` set.
- Use Flask's `session` for login state (`app.secret_key` must be set) — no custom cookie handling.
- Use CSS variables — never hardcode hex values (only relevant if `register.html`/`style.css` need
  touching, which is not expected here).
- All templates extend `base.html` — already true for `register.html`, no change.

## Definition of done
- [ ] Submitting the form at `/register` with a new name/email/password creates a row in `users`
      with a hashed (not plaintext) password.
- [ ] After a successful registration, the browser is redirected away from `/register` and the
      session is logged in (subsequent requests carry `session["user_id"]`).
- [ ] Submitting with an email that already exists in `users` re-renders `register.html` with an
      error message and does not create a duplicate row.
- [ ] Submitting with a missing name, missing email, or missing password re-renders `register.html`
      with an error message and does not insert a row.
- [ ] Restarting the app and registering again with a different email still works (no regressions
      to `init_db()`/`seed_db()` startup behavior).
- [ ] No plaintext passwords appear anywhere in `expense_tracker.db`.
