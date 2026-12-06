"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "register" | "forgot";
export function AuthScreen({ mode }: { mode: Mode }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [show, setShow] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok?: boolean } | null>(
    null,
  );
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const update = (key: keyof typeof form, value: string) =>
    setForm({ ...form, [key]: value });
  const emailValid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email);
  const passwordValid = form.password.length >= 8;
  const valid =
    mode === "forgot"
      ? emailValid
      : mode === "login"
        ? emailValid && form.password.length > 0
        : form.name.length >= 3 &&
          emailValid &&
          form.phone.replace(/\D/g, "").length >= 10 &&
          passwordValid &&
          form.confirm === form.password;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setMessage(null);
    if (!valid) return;
    setLoading(true);
    if (mode === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });
      if (error) {
        setMessage({ text: error.message });
        setLoading(false);
        return;
      }
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();
      if (profileError || !profile) {
        setMessage({
          text: "La cuenta existe, pero su perfil aún no tiene permisos configurados.",
        });
        setLoading(false);
        return;
      }
      const requested = new URLSearchParams(window.location.search).get("next");
      const fallback =
        profile.role === "admin"
          ? "/admin"
          : profile.role === "staff"
            ? "/empleado"
            : "/cliente";
      const destination =
        requested?.startsWith("/") && !requested.startsWith("//")
          ? requested
          : fallback;
      router.replace(destination);
      router.refresh();
      return;
    }
    if (mode === "register") {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setMessage({ text: payload.error ?? "No se pudo crear la cuenta." });
        setLoading(false);
        return;
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });
      if (signInError) {
        setMessage({
          text: "La cuenta fue creada, pero no se pudo iniciar sesión automáticamente. Intenta entrar desde el inicio de sesión.",
        });
        setLoading(false);
        return;
      }
      router.replace("/cliente");
      router.refresh();
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(form.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/actualizar-contrasena`,
    });
    setLoading(false);
    setMessage(
      error
        ? { text: error.message }
        : {
            text: "Si el correo está registrado, recibirás un enlace seguro en unos minutos.",
            ok: true,
          },
    );
  };
  const content = {
    login: {
      title: "Qué bueno verte",
      subtitle: "Ingresa a tu espacio y administra tus próximas citas.",
      button: "Iniciar sesión",
    },
    register: {
      title: "Crea tu cuenta",
      subtitle: "Tu próxima gran experiencia está a unos cuantos pasos.",
      button: "Crear cuenta",
    },
    forgot: {
      title: "Recupera tu acceso",
      subtitle: "Escribe tu correo para recibir un enlace seguro.",
      button: "Solicitar recuperación",
    },
  }[mode];
  return (
    <main className="grid min-h-screen lg:grid-cols-[.85fr_1.15fr]">
      <section className="relative hidden overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(82,182,255,.28),transparent_34%),radial-gradient(circle_at_70%_70%,rgba(165,100,255,.2),transparent_38%)]" />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative max-w-xl">
          <p className="eyebrow mb-5">Cuidado, precisión, tiempo</p>
          <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-[-.055em]">
            Tu mejor versión
            <br />
            <span className="text-gradient">empieza aquí.</span>
          </h1>
          <p className="mt-6 max-w-md leading-7 text-slate-300">
            Reserva, consulta y administra cada detalle de tu visita desde un
            solo lugar.
          </p>
        </div>
        <div className="relative flex gap-3 text-sm text-slate-400">
          <span className="flex items-center gap-2">
            <Check size={15} className="text-emerald-300" />
            Supabase conectado
          </span>
          <span className="flex items-center gap-2">
            <LockKeyhole size={15} className="text-cyan-300" />
            Sesiones seguras
          </span>
        </div>
      </section>
      <section className="flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-[480px]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/" className="icon-button">
              <ArrowLeft size={18} />
            </Link>
          </div>
          <Link
            href="/"
            className="mb-10 hidden items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white lg:inline-flex"
          >
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>
          <div className="glass rounded-[30px] p-6 sm:p-8">
            <p className="eyebrow mb-3">CitaNube</p>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              {content.title}
            </h1>
            <p className="mt-3 leading-6 text-slate-400">{content.subtitle}</p>
            <form className="mt-7 grid gap-4" onSubmit={submit} noValidate>
              {mode === "register" && (
                <>
                  <Field
                    label="Nombre completo"
                    icon={UserRound}
                    value={form.name}
                    onChange={(v) => update("name", v)}
                    placeholder="Tu nombre y apellido"
                    error={
                      submitted && form.name.length < 3
                        ? "Escribe tu nombre completo."
                        : undefined
                    }
                  />
                  <Field
                    label="Teléfono"
                    icon={Phone}
                    value={form.phone}
                    onChange={(v) => update("phone", v)}
                    placeholder="55 1234 5678"
                    type="tel"
                    error={
                      submitted && form.phone.replace(/\D/g, "").length < 10
                        ? "Incluye al menos 10 dígitos."
                        : undefined
                    }
                  />
                </>
              )}
              <Field
                label="Correo electrónico"
                icon={Mail}
                value={form.email}
                onChange={(v) => update("email", v)}
                placeholder="nombre@correo.com"
                type="email"
                error={
                  submitted && !emailValid
                    ? "Escribe un correo válido."
                    : undefined
                }
              />
              {mode !== "forgot" && (
                <Field
                  label="Contraseña"
                  icon={LockKeyhole}
                  value={form.password}
                  onChange={(v) => update("password", v)}
                  placeholder={
                    mode === "register"
                      ? "Mínimo 8 caracteres"
                      : "Tu contraseña"
                  }
                  type={show ? "text" : "password"}
                  action={
                    <button
                      type="button"
                      aria-label={
                        show ? "Ocultar contraseña" : "Mostrar contraseña"
                      }
                      onClick={() => setShow(!show)}
                      className="text-slate-400 hover:text-white"
                    >
                      {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  }
                  error={
                    submitted &&
                    (mode === "register" ? !passwordValid : !form.password)
                      ? mode === "register"
                        ? "Usa al menos 8 caracteres."
                        : "Escribe tu contraseña."
                      : undefined
                  }
                />
              )}{" "}
              {mode === "register" && (
                <Field
                  label="Confirmar contraseña"
                  icon={LockKeyhole}
                  value={form.confirm}
                  onChange={(v) => update("confirm", v)}
                  placeholder="Repite tu contraseña"
                  type={show ? "text" : "password"}
                  error={
                    submitted && form.confirm !== form.password
                      ? "Las contraseñas no coinciden."
                      : undefined
                  }
                />
              )}{" "}
              {mode === "login" && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-slate-400">
                    <input type="checkbox" className="accent-cyan-300" />
                    Recordarme
                  </label>
                  <Link
                    href="/recuperar"
                    className="font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    Olvidé mi contraseña
                  </Link>
                </div>
              )}
              {message && (
                <p
                  className={`rounded-xl border px-3 py-2 text-sm ${message.ok ? "border-emerald-300/20 bg-emerald-300/5 text-emerald-200" : "border-rose-300/20 bg-rose-300/5 text-rose-200"}`}
                >
                  {message.text}
                </p>
              )}
              <button
                className="btn btn-primary mt-2 w-full"
                disabled={loading}
              >
                {loading ? "Procesando…" : content.button}
              </button>
            </form>
            {mode === "login" && (
              <p className="mt-6 text-center text-sm text-slate-400">
                ¿Aún no tienes cuenta?{" "}
                <Link href="/registro" className="font-bold text-cyan-300">
                  Regístrate
                </Link>
              </p>
            )}
            {mode === "register" && (
              <p className="mt-6 text-center text-sm text-slate-400">
                ¿Ya tienes cuenta?{" "}
                <Link href="/login" className="font-bold text-cyan-300">
                  Inicia sesión
                </Link>
              </p>
            )}
            {mode === "forgot" && (
              <p className="mt-6 text-center text-sm text-slate-400">
                <Link href="/login" className="font-bold text-cyan-300">
                  Volver a iniciar sesión
                </Link>
              </p>
            )}
          </div>
          <p className="mt-5 text-center text-xs leading-5 text-slate-500">
            Autenticación protegida por Supabase Auth.
          </p>
        </div>
      </section>
    </main>
  );
}

function Field({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = "text",
  action,
  error,
}: {
  label: string;
  icon: typeof Mail;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  action?: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <div
        className={`flex items-center gap-3 rounded-[13px] border bg-[#030919]/50 px-3 transition ${error ? "border-rose-400/60" : "border-white/[.12] focus-within:border-cyan-300/60 focus-within:ring-2 focus-within:ring-cyan-300/10"}`}
      >
        <Icon size={18} className="shrink-0 text-slate-500" />
        <input
          className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-600"
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        {action}
      </div>
      {error && <span className="text-xs text-rose-300">{error}</span>}
    </div>
  );
}
