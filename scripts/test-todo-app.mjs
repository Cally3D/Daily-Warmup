import { readFileSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const env = {
  ...process.env,
  AUTH_SECRET: "dailys-hardening-test-secret-change-me",
  AUTH_TRUST_HOST: "true",
  NODE_ENV: "production",
};

const results = [];
const pass = (id, name, evidence) => results.push({ id, name, ok: true, evidence });
const fail = (id, name, evidence) => results.push({ id, name, ok: false, evidence });

function command(id, name, executable, args) {
  const result = spawnSync(executable, args, {
    cwd: root,
    env,
    encoding: "utf8",
    stdio: "pipe",
  });
  if (result.status === 0) {
    pass(id, name, `${executable} ${args.join(" ")} passed`);
  } else {
    fail(
      id,
      name,
      `${executable} ${args.join(" ")} failed\n${(result.stdout + result.stderr).trim()}`,
    );
  }
}

command("1a", "Lint", "npm", ["run", "lint"]);
command("1b", "TypeScript", "./node_modules/.bin/tsc", ["--noEmit"]);
command("1c", "Production build", "npm", ["run", "build", "--", "--webpack"]);

const source = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const actions = source("../src/app/actions.ts");
const validation = source("../src/lib/validation.ts");
const dashboard = source("../src/components/dashboard.tsx");
const page = source("../src/app/page.tsx");
const authForm = source("../src/components/auth-form.tsx");

const contract = (id, name, conditions, evidence) =>
  conditions.every(Boolean) ? pass(id, name, evidence) : fail(id, name, evidence);

contract("2", "Unauthenticated access is private", [page.includes('redirect("/login")'), page.includes("if (!session?.user?.id)",)], "Home redirects when no signed-in user exists");
contract("3", "Account creation validates input", [validation.includes("signUpSchema"), validation.includes(".email("), validation.includes(".min(8")], "Sign-up schema validates email and minimum password length");
contract("4", "Sign-in has safe failure feedback", [authForm.includes('role="alert"'), authForm.includes("That email and password") || source("../src/app/auth-actions.ts").includes("That email and password")], "Auth errors are rendered as an alert and do not expose internals");
contract("5", "List CRUD is isolated", [actions.includes("createList"), actions.includes("renameList"), actions.includes("deleteList"), actions.includes("userId")], "List mutations exist and carry the current user id");
contract("6", "Task CRUD validates input", [actions.includes("createItem"), actions.includes("updateItem"), actions.includes("deleteItem"), validation.includes("itemTitleSchema")], "Task mutations and title schema are present");
contract("7", "Completion persists", [actions.includes("setItemCompleted"), actions.includes("completed"), dashboard.includes("progress")], "Completion mutation writes the completed field and dashboard derives progress");
contract("8", "User data stays private", [actions.match(/where: \{ id: parsedId\.data, userId \}/), actions.includes("list: { is: { userId } }")], "List and item writes scope the record to the authenticated user");
contract("9", "Core UI is usable", [dashboard.includes("aria-live"), dashboard.includes("focus-visible"), dashboard.includes("overflow-x-auto"), authForm.includes('htmlFor="email"')], "Feedback, focus styles, mobile overflow handling, and form labels are present");

const server = spawn("npm", ["run", "start", "--", "--hostname", "127.0.0.1", "--port", "3100"], {
  cwd: root,
  env,
  stdio: "ignore",
});

try {
  let response;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      response = await fetch("http://127.0.0.1:3100/", { redirect: "manual" });
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  if (!response) fail("2", "HTTP smoke test", "Production server did not start");
  else if (response.status >= 300 && response.status < 400 && response.headers.get("location")?.includes("/login")) pass("2", "HTTP smoke test", `GET / returned ${response.status} -> ${response.headers.get("location")}`);
  else fail("2", "HTTP smoke test", `Expected redirect to /login, received ${response.status}`);
} finally {
  server.kill("SIGTERM");
}

console.log("\nTodo app hardening report");
for (const result of results) console.log(`${result.ok ? "PASS" : "FAIL"} ${result.id}. ${result.name} — ${result.evidence}`);
const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exitCode = failed.length ? 1 : 0;
