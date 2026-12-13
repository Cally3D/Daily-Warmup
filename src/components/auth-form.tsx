"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Check, Leaf, LockKeyhole, Mail } from "lucide-react";
import { signInAction, signUpAction } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "signin" | "signup";

function AuthPanel({ mode }: { mode: Mode }) {
  const action = mode === "signin" ? signInAction : signUpAction;
  const [state, formAction, pending] = useActionState(action, {});
  const isSignUp = mode === "signup";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      {isSignUp && (
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="name">
            Your name <span className="text-muted-foreground">(optional)</span>
          </label>
          <Input
            autoComplete="name"
            id="name"
            maxLength={60}
            name="name"
            placeholder="How should we call you?"
          />
        </div>
      )}
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="email">
          Email address
        </label>
        <div className="relative">
          <Mail
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoComplete="email"
            className="pl-10"
            id="email"
            maxLength={254}
            name="email"
            placeholder="you@example.com"
            required
            type="email"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="password">
          Password
        </label>
        <div className="relative">
          <LockKeyhole
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoComplete={isSignUp ? "new-password" : "current-password"}
            className="pl-10"
            id="password"
            maxLength={72}
            minLength={isSignUp ? 8 : undefined}
            name="password"
            placeholder={isSignUp ? "At least 8 characters" : "Your password"}
            required
            type="password"
          />
        </div>
      </div>

      {state.error && (
        <p
          aria-live="polite"
          className="rounded-lg border border-[#f1d8d4] bg-[#fff7f5] px-3 py-2.5 text-sm text-[#9b443a]"
          role="alert"
        >
          {state.error}
        </p>
      )}

      <Button className="w-full" disabled={pending} type="submit">
        {pending
          ? isSignUp
            ? "Creating your account…"
            : "Signing in…"
          : isSignUp
            ? "Create your account"
            : "Sign in"}
        {!pending && <ArrowRight aria-hidden="true" className="size-4" />}
      </Button>
      {isSignUp && (
        <p className="text-center text-xs leading-5 text-muted-foreground">
          By continuing, you agree to keep your account details safe.
        </p>
      )}
    </form>
  );
}

export function AuthForm() {
  const [mode, setMode] = useState<Mode>("signin");

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-10 flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Check aria-hidden="true" className="size-5" strokeWidth={2.5} />
        </span>
        <span className="text-lg font-semibold tracking-tight">Daily&apos;s</span>
      </div>
      <div className="mb-7">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#eaf1e9] px-3 py-1.5 text-xs font-medium text-primary">
          <Leaf aria-hidden="true" className="size-3.5" />
          A little more room to think
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-[2.1rem]">
          {mode === "signin" ? "Welcome back." : "Start fresh."}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {mode === "signin"
            ? "Your plans are right where you left them."
            : "Make a space for all the things on your mind."}
        </p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_12px_42px_-32px_rgba(27,45,33,0.28)] sm:p-8">
        <div className="flex items-center gap-1 rounded-xl bg-muted p-1">
          {(["signin", "signup"] as const).map((value) => (
            <button
              aria-pressed={mode === value}
              className={`h-9 flex-1 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                mode === value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              key={value}
              onClick={() => setMode(value)}
              type="button"
            >
              {value === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
        <AuthPanel key={mode} mode={mode} />
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Your lists are private and just for you.
      </p>
    </div>
  );
}
