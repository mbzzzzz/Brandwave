"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const { error } = await authClient.signUp.email({
        email,
        password,
        name,
      });
      if (error) {
        toast.error(error.message ?? "Sign-up failed");
        return;
      }
      toast.success("Account created — let's set up your workspace");
      router.push("/onboarding");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-up failed");
    } finally {
      setBusy(false);
    }
  }

  async function signUpWithGoogle() {
    if (busy) return;
    setBusy(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/onboarding",
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-up failed");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Create your workspace
        </h1>
        <p className="text-sm text-text-secondary">
          Two minutes from sign-up to your first generation
        </p>
      </div>

      <button
        type="button"
        onClick={signUpWithGoogle}
        disabled={busy}
        className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-border-subtle bg-surface hover:bg-surface-container text-text-primary text-sm font-medium transition-colors disabled:opacity-50"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden>
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        Sign up with Google
      </button>

      <div className="flex items-center gap-3 text-xs text-text-tertiary">
        <span className="flex-1 h-px bg-border-subtle" />
        OR
        <span className="flex-1 h-px bg-border-subtle" />
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <Field
          label="Your name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={setName}
          required
          disabled={busy}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          required
          disabled={busy}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={setPassword}
          required
          disabled={busy}
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary to-brand-tiktok text-surface-card font-mono text-xs uppercase tracking-wider font-bold hover:opacity-90 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-wait"
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-sm text-text-secondary text-center">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-primary hover:text-text-primary transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  ...props
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const { onChange, ...rest } = props;
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary">
        {label}
      </span>
      <input
        {...rest}
        onChange={(e) => onChange(e.target.value)}
        className="bg-surface rounded-lg border border-border-subtle px-3 py-2.5 text-sm text-text-primary outline-none focus:border-primary/50 disabled:opacity-60 placeholder:text-text-tertiary transition-colors"
      />
    </label>
  );
}
