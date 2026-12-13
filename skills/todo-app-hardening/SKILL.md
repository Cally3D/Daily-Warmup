# Todo app hardening skill

Use this skill from the repository root to verify the acceptance table in `docs/todo-app-scope.md` and the task brief.

## Run

```sh
node scripts/test-todo-app.mjs
```

The runner performs the following checks:

1. lint, TypeScript, and production build;
2. an HTTP smoke test that checks unauthenticated access redirects to `/login` and the login page renders;
3. source-contract checks for server-side validation, user scoping, feedback, labels, focus states, and mobile layout.

It prints one PASS/FAIL row per acceptance case and exits non-zero if any row fails. The source-contract checks are deliberately conservative: they verify that important protections are present, not that a browser interaction was simulated. For full account and CRUD interaction coverage, run the same table manually in a browser or add a browser driver later.

## Report format

The report must include every row, its status, and a short evidence string. Do not claim that an unexecuted browser interaction passed.
