"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/lib/actions";
import { Logo } from "@/components/logo";
import { Button, Field, inputClass } from "@/components/ui";
import Link from "next/link";
import { Suspense } from "react";

const demos = [
  { email: "yonetici@avlu.app", label: "Yönetici", hint: "Zeytinlik paneli" },
  { email: "sakin@avlu.app", label: "Sakin", hint: "Elif · B-102" },
  { email: "kurumsal@avlu.app", label: "Kurumsal", hint: "İki site" },
  { email: "guvenlik@avlu.app", label: "Güvenlik", hint: "Kapı" },
  { email: "saha@avlu.app", label: "Saha", hint: "Arıza" },
  { email: "denetci@avlu.app", label: "Denetçi", hint: "Mali" },
];

function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const [state, action, pending] = useActionState(loginAction, null);

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <Link href="/">
        <Logo />
      </Link>
      <h1 className="mt-8 font-display text-4xl text-olive">Avluya gir.</h1>
      <p className="mt-2 text-sm text-ink-soft">Şifre: avlu123 — hesap seçin veya yazın.</p>

      <div className="mt-6 grid grid-cols-2 gap-2">
        {demos.map((d) => (
          <form key={d.email} action={action}>
            <input type="hidden" name="email" value={d.email} />
            <input type="hidden" name="password" value="avlu123" />
            <input type="hidden" name="next" value={next} />
            <button
              type="submit"
              className="w-full rounded-2xl border border-line bg-white/80 px-3 py-3 text-left hover:border-clay"
            >
              <span className="block text-sm font-semibold">{d.label}</span>
              <span className="text-[11px] text-ink-soft">{d.hint}</span>
            </button>
          </form>
        ))}
      </div>

      <form action={action} className="mt-8 space-y-3">
        <input type="hidden" name="next" value={next} />
        <Field label="E-posta">
          <input className={inputClass} name="email" type="email" required autoComplete="username" />
        </Field>
        <Field label="Şifre">
          <input className={inputClass} name="password" type="password" required autoComplete="current-password" />
        </Field>
        {state?.error ? <p className="text-sm text-rose">{state.error}</p> : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Giriliyor…" : "Giriş"}
        </Button>
      </form>
    </div>
  );
}

export default function Page() {
  return (
    <div className="min-h-dvh court-vignette">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
