"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/ui/logo";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8 || password !== confirm)
      return setMessage(
        "Usa al menos 8 caracteres y confirma la misma contraseña.",
      );
    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    setLoading(false);
    if (error) return setMessage(error.message);
    router.replace("/cliente");
    router.refresh();
  }
  return (
    <main className="grid min-h-screen place-items-center p-5">
      <form
        onSubmit={submit}
        className="glass w-full max-w-md rounded-[30px] p-7"
      >
        <Logo />
        <h1 className="page-title mt-8">Nueva contraseña</h1>
        <p className="mt-2 text-sm text-slate-400">
          Crea una contraseña segura para volver a entrar.
        </p>
        <div className="mt-6 grid gap-4">
          <label className="field">
            <span>Nueva contraseña</span>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Confirmar contraseña</span>
            <input
              className="input"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          {message && <p className="text-sm text-rose-300">{message}</p>}
          <button disabled={loading} className="btn btn-primary">
            {loading ? "Guardando…" : "Actualizar contraseña"}
          </button>
        </div>
      </form>
    </main>
  );
}
