# Spec: Login And Logout

## Overview
Wires up the two remaining auth placeholders. `/login` currently only renders `login.html` on `GET`
with no `POST` handler, and `/logout` is a stub that returns the plain string `"Logout — coming in
Step 3"`. This step adds session-based sign-in (verifying the submitted password against the stored
hash) and session teardown on logout, reusing the exact `session["user_id"]` convention established
in registration (step 2) rather than inventing a new one.

## Depends on
Step 1 (Database setup) — `users` table with `password_hash`. Already complete.
Step 2 (Registration) — establishes `app.secret_key`, the `session["user_id"]` login convention, and
the SELECT-by-email query pattern this step reuses. Already complete.

## Routes
- `POST /login` — accept email/password, verify against the stored hash, start the session, redirect to `/profile` — public
- (No change to `GET /login`, which continues to render the empty form)
- `GET /logout` — clear the session and redirect to `/login` — logged-in (safe to call regardless of state; a non-logged-in visitor is simply redirected)

## Database changes
No database changes. Login only needs to read the existing `users` row (`email`, `password_hash`);
logout touches no database state at all. Verified against `database/db.py:18-28`.

## Templates
- **Create:** none
- **Modify:** `templates/login.html` — no structural change needed; it already renders `{{ error }}`
  when the view passes one, same pattern as `register.html`.

## Files to change
- `app.py`:
  - Change `@app.route("/login")` to accept `methods=["GET", "POST"]`. On `POST`: read
    `email`/`password` from `request.form`, look up the user by email (`SELECT id, password_hash
    FROM users WHERE email = ?`), verify the password with `check_password_hash`, and either set
    `session["user_id"]` and redirect to `/profile`, or re-render `login.html` with an error.
  - Replace the `/logout` stub with `session.pop("user_id", None)` followed by
    `redirect(url_for("login"))`.
  - Add `check_password_hash` to the existing `from werkzeug.security import ...` line.

## Files to create
None.

## New dependencies
No new dependencies.

## Rules for implementation
- No SQLAlchemy or ORMs — raw `sqlite3` via `database/db.py`, matching the pattern already used by
  `register()` and `seed_db()`.
- Parameterised queries only — never format user input into SQL strings.
- Passwords verified with `werkzeug.security.check_password_hash` against the stored hash — never
  compare plaintext passwords directly.
- Use one generic error message for a failed login (e.g. "Invalid email or password.") — do not
  reveal whether the email exists or the password was wrong, to avoid leaking which emails are registered.
- Use Flask's `session` for login state, consistent with registration — no custom cookie handling.
- Use CSS variables — never hardcode hex values (not expected to be touched here).
- All templates extend `base.html` — already true for `login.html`, no change.

## Definition of done
- [ ] Logging in with a correct email/password (e.g. the seeded `demo@spendly.com` / `demo123`)
      redirects to `/profile` and sets `session["user_id"]`.
- [ ] Logging in with a correct email but wrong password re-renders `login.html` with a generic
      error message and does not set the session.
- [ ] Logging in with an email that doesn't exist re-renders `login.html` with the same generic
      error message (not a different one) and does not set the session.
- [ ] Visiting `/logout` after being logged in clears the session and redirects to `/login`.
- [ ] Visiting `/logout` while not logged in does not error — it redirects to `/login` the same way.
- [ ] No plaintext password comparison appears anywhere in the new code (verified via
      `check_password_hash` usage only).
