"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login, demoLogin, type LoginState } from "@/app/(admin)/admin/actions";
import { input, label } from "@/components/admin/ui";
import { SkewButton } from "@/components/ui";

export function LoginForm({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <div className="mt-8">
      {demo && (
        <>
          <form action={demoLogin}>
            <DemoButton />
          </form>
          <p className="mt-3 text-center text-xs text-frost-soft">No password needed. Sample data only, restored every night.</p>
          <div className="my-7 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-frost-soft/70 uppercase">
            <span className="h-px flex-1 bg-line" /> or staff login <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}
      <form action={action} className="space-y-4">
        <label className="block">
          <span className={label}>Email</span>
          <input name="email" type="email" required autoComplete="username" className={input} />
        </label>
        <label className="block">
          <span className={label}>Password</span>
          <input name="password" type="password" required autoComplete="current-password" className={input} />
        </label>
        {state.error && (
          <p className="border border-volt/50 bg-volt/10 px-3.5 py-2.5 text-sm text-aqua" role="alert">
            {state.error}
          </p>
        )}
        <SkewButton variant="ghost" className="w-full" disabled={pending} arrow={false}>
          {pending ? "Signing in…" : "Sign in"}
        </SkewButton>
      </form>
    </div>
  );
}

function DemoButton() {
  const { pending } = useFormStatus();
  return (
    <SkewButton size="lg" className="w-full" disabled={pending}>
      {pending ? "Opening the store…" : "Try the live demo"}
    </SkewButton>
  );
}
