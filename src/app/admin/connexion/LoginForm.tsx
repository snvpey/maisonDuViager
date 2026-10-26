"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const { error } = await browserClient().auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    setPending(false);
    if (error) return setError("E-mail ou mot de passe incorrect.");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow">
      {error && (
        <p role="alert" className="font-semibold text-red-600">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="email" className="mb-1 block font-semibold">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block font-semibold">Mot de passe</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      <button disabled={pending} className="btn btn-brown w-full">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
