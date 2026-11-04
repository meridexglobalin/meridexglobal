import { useState, type FormEvent } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { emailSchema } from "@/lib/validation";

type Mode = "signin" | "signup" | "forgot";

export function AdminLogin() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!emailSchema.safeParse(email).success) {
      toast.error("Enter a valid email address");
      return;
    }
    if (mode !== "forgot" && password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        setNotice(
          "Check your inbox to confirm your email. Access is granted only to authorised, verified addresses.",
        );
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setNotice("If an account exists for that email, a reset link is on its way.");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/admin`,
    });
    if (result.error) toast.error(result.error.message ?? "Google sign-in failed");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-forest px-4 py-12">
      <div className="pattern-meridian absolute inset-0" aria-hidden />
      <div className="relative w-full max-w-md rounded-3xl bg-card p-8 shadow-lift md:p-10">
        <div className="flex items-center gap-3">
          <img src="/images/logo-mark.png" alt="" className="h-11 w-11" />
          <div>
            <p className="font-display text-xl font-semibold tracking-[0.1em] text-forest">
              MERIDEX<span className="text-gold">GLOBAL</span>
            </p>
            <p className="text-[0.62rem] uppercase tracking-[0.24em] text-muted-foreground">
              Admin console
            </p>
          </div>
        </div>
        <h1 className="mt-8 font-display text-3xl font-semibold text-forest">
          {mode === "signin"
            ? "Sign in"
            : mode === "signup"
              ? "Create your account"
              : "Reset password"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "signup"
            ? "For authorised staff only. Roles are assigned after email verification."
            : "Restricted area for authorised Meridexglobal staff."}
        </p>

        {notice ? (
          <div className="mt-6 rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm text-charcoal">
            {notice}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5"
                required
              />
            </div>
            {mode !== "forgot" && (
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5"
                  required
                  minLength={8}
                />
              </div>
            )}
            <Button type="submit" variant="forest" className="h-11 w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {mode === "signin"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
            </Button>
          </form>
        )}

        {mode !== "forgot" && !notice && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or{" "}
              <span className="h-px flex-1 bg-border" />
            </div>
            <Button type="button" variant="outline" className="h-11 w-full" onClick={google}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
                />
              </svg>
              Continue with Google
            </Button>
          </>
        )}

        <div className="mt-6 flex flex-wrap justify-between gap-2 text-xs">
          {mode === "signin" ? (
            <>
              <button
                type="button"
                className="font-semibold text-forest hover:underline"
                onClick={() => setMode("forgot")}
              >
                Forgot password?
              </button>
              <button
                type="button"
                className="font-semibold text-forest hover:underline"
                onClick={() => setMode("signup")}
              >
                First-time setup
              </button>
            </>
          ) : (
            <button
              type="button"
              className="font-semibold text-forest hover:underline"
              onClick={() => {
                setMode("signin");
                setNotice(null);
              }}
            >
              ← Back to sign in
            </button>
          )}
        </div>
        <p className="mt-6 flex items-center gap-2 text-[0.7rem] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-forest-soft" /> All access is verified on the
          server for every request.
        </p>
      </div>
    </div>
  );
}
