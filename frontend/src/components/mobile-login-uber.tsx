"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { authApi } from "@/librerias/api/auth.api";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";

type VistaMobile = "login" | "registro";

const PRIMARY_BTN_STYLE = {
  backgroundImage:
    "linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 100%), linear-gradient(90deg, rgb(29, 97, 231) 0%, rgb(29, 97, 231) 100%)",
};

function PeruFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 18" className={className} aria-hidden="true">
      <rect width="8" height="18" x="0" y="0" fill="#D91023" />
      <rect width="8" height="18" x="8" y="0" fill="#FFFFFF" />
      <rect width="8" height="18" x="16" y="0" fill="#D91023" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg className="size-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg className="size-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M16.671 15.469l.532-3.469h-3.328V9.749c0-.949.465-1.874 1.956-1.874h1.513V4.922s-1.374-.234-2.687-.234c-2.741 0-4.533 1.662-4.533 4.668V12H7.078v3.469h3.046v8.385a12.1 12.1 0 003.75 0v-8.385h2.797z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      className="size-[18px] shrink-0 fill-[#1A1C1E]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

const INPUT_CLASS =
  "h-[40px] w-full rounded-[10px] border border-[#E5E9F0] bg-white px-[12px] text-[13.5px] font-medium tracking-[-0.01em] text-[#1A1C1E] placeholder:text-[#A3ACB8] shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus:outline-none focus:border-[#1D61E7] focus:ring-2 focus:ring-[#1D61E7]/15 disabled:opacity-60 transition";

const LABEL_CLASS =
  "block text-[11.5px] font-medium leading-[1.3] tracking-[-0.01em] text-[#5C6470] mb-[4px]";

const SOCIAL_BTN_CLASS =
  "flex-1 h-[42px] rounded-[10px] border border-[#E8ECF2] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),inset_0_-2px_4px_rgba(244,245,250,0.7)] hover:border-[#D5DBE5] flex items-center justify-center cursor-pointer active:scale-[0.97] transition";

const PRIMARY_BTN_CLASS =
  "h-[42px] w-full rounded-[10px] border-0 text-white text-[13.5px] font-semibold leading-none tracking-[-0.01em] shadow-[0_6px_16px_-4px_rgba(29,97,231,0.45)] flex items-center justify-center gap-2 cursor-pointer hover:brightness-[1.03] active:scale-[0.985] transition disabled:opacity-70";

export function MobileLoginUber({
  initialTab = "login",
}: {
  initialTab?: "login" | "registro";
}) {
  const router = useRouter();
  const establecerSesion = useAuthStore((state) => state.establecerSesion);

  const [vista, setVista] = useState<VistaMobile>(initialTab);
  const [returnUrl, setReturnUrl] = useState("/cliente/tienda");

  // Estado Login
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Estado Registro
  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  useEffect(() => {
    setVista(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect");
      if (redirect) {
        setReturnUrl(redirect);
      }
    }
  }, []);

  const handleSocialToast = (proveedor: string) => {
    toast.info(`Ingreso con ${proveedor}`, {
      description: `El inicio de sesión con ${proveedor} estará disponible próximamente. Por ahora ingresa con tu correo.`,
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const respuesta = await authApi.login({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      establecerSesion(respuesta);

      switch (respuesta.rol) {
        case "CLIENTE":
          router.push("/cliente/tienda");
          break;
        case "EMPRESA":
          router.push("/empresa/dashboard");
          break;
        case "REPARTIDOR":
          router.push("/repartidor/pedidos");
          break;
        case "ADMIN":
          router.push("/admin/dashboard");
          break;
        default:
          router.push("/");
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setLoginError(err.message);
      } else {
        setLoginError(
          "Error al iniciar sesión. Verifica la conexión con el servidor."
        );
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!nombres.trim() || !apellidos.trim()) {
      setRegError("Por favor, ingresa tus nombres y apellidos completos.");
      return;
    }

    if (!regEmail.trim() || !regEmail.includes("@")) {
      setRegError("Por favor, ingresa un correo electrónico válido.");
      return;
    }

    if (regPassword.length < 6) {
      setRegError("La contraseña debe tener un mínimo de 6 caracteres.");
      return;
    }

    if (regPassword !== confirmPassword) {
      setRegError("Las contraseñas no coinciden. Por favor verifícalas.");
      return;
    }

    setRegLoading(true);

    try {
      const telefonoLimpio = telefono.trim();
      const respuesta = await authApi.registroCliente({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        email: regEmail.trim().toLowerCase(),
        telefono: telefonoLimpio || undefined,
        password: regPassword,
      });

      establecerSesion(respuesta);

      toast.success("¡Cuenta creada exitosamente!", {
        description: `Bienvenido a RappiGas, ${respuesta.nombres}. ¡Empieza a acumular RappiPuntos con tus pedidos!`,
        duration: 4000,
      });

      router.push(returnUrl);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "Ocurrió un error al registrar tu cuenta. El correo podría estar ya en uso.";
      setRegError(errorMsg);
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="lg:hidden relative min-h-svh w-full overflow-x-hidden overflow-y-auto bg-white flex flex-col items-center justify-center px-5 py-4 font-sans">
      {/* Patrón sutil de cuadrícula redondeada y brillo pastel (Version 5) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 w-full h-[210px] overflow-hidden"
      >
        <div
          className="absolute -top-6 -right-4 w-[270px] h-[200px] opacity-85"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(226,232,244,0.85) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,232,244,0.85) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage:
              "radial-gradient(ellipse at top right, black 20%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at top right, black 20%, transparent 72%)",
          }}
        />
        <div
          className="absolute -top-16 -right-10 w-[230px] h-[170px] rounded-full blur-3xl opacity-45"
          style={{
            background:
              "linear-gradient(135deg, #2567E8 0%, #6CC5FF 48%, #FBC2EB 100%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent" />
      </div>

      {/* Contenedor central compacto Version 5 */}
      <div className="relative z-10 w-full max-w-[356px] flex flex-col items-center gap-3.5">
        {/* Logo RappiGas */}
        <Link
          href="/"
          className="inline-flex items-center justify-center active:scale-95 transition"
          title="Ir a RappiGas"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/img/logo/Logo_rappi_gas.png"
            alt="Logo RappiGas"
            className="h-12 w-auto object-contain"
          />
        </Link>

        {/* Encabezado compacto */}
        <div className="flex flex-col items-center text-center gap-1">
          <h1 className="text-[24px] font-bold leading-[1.15] tracking-[-0.025em] text-[#111827]">
            Empieza ahora
          </h1>
          <p className="text-[11.5px] font-normal leading-[1.35] text-[#6C7278] max-w-[235px]">
            Crea una cuenta o inicia sesión para pedir tu gas al instante
          </p>
        </div>

        {/* Selector segmentado (Tabbing Version 5) */}
        <div
          role="tablist"
          aria-label="Cambiar entre iniciar sesión y registro"
          className="w-full h-[36px] p-[3px] rounded-[9px] bg-[#F2F4F8] border border-[#EAEEF4] shadow-[inset_0_2px_4px_rgba(16,24,40,0.03)] grid grid-cols-2 gap-[2px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={vista === "login"}
            onClick={() => {
              setRegError(null);
              setVista("login");
            }}
            className={cn(
              "h-full rounded-[6px] text-[13px] font-semibold tracking-[-0.01em] transition cursor-pointer",
              vista === "login"
                ? "bg-white text-[#1A1C1E] shadow-[0_1px_3px_rgba(16,24,40,0.08)]"
                : "text-[#7A8291] hover:text-[#1A1C1E]"
            )}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={vista === "registro"}
            onClick={() => {
              setLoginError(null);
              setVista("registro");
            }}
            className={cn(
              "h-full rounded-[6px] text-[13px] font-semibold tracking-[-0.01em] transition cursor-pointer",
              vista === "registro"
                ? "bg-white text-[#1A1C1E] shadow-[0_1px_3px_rgba(16,24,40,0.08)]"
                : "text-[#7A8291] hover:text-[#1A1C1E]"
            )}
          >
            Registrarse
          </button>
        </div>

        {vista === "login" ? (
          /* ================= LOGIN VERSION 5 COMPACTO ================= */
          <form onSubmit={handleLogin} className="w-full flex flex-col gap-3.5">
            <div className="flex flex-col gap-2.5">
              {loginError && (
                <div className="p-2 text-[11.5px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-[9px] flex items-center gap-2">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label htmlFor="m-login-email" className={LABEL_CLASS}>
                  Correo electrónico
                </label>
                <input
                  id="m-login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="tucorreo@ejemplo.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  disabled={loginLoading}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="m-login-password" className={LABEL_CLASS}>
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="m-login-password"
                    type={showLoginPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    disabled={loginLoading}
                    className={`${INPUT_CLASS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={
                      showLoginPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A3ACB8] hover:text-[#5C6470] p-1 cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <Eye className="size-[16px]" />
                    ) : (
                      <EyeOff className="size-[16px]" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5">
                  <Checkbox
                    id="m-remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) =>
                      setRememberMe(Boolean(checked))
                    }
                    className="size-[15px] rounded-[4px] border-[#9AA3B2] data-[state=checked]:bg-[#1D61E7] data-[state=checked]:border-[#1D61E7]"
                  />
                  <label
                    htmlFor="m-remember"
                    className="text-[11.5px] font-medium leading-none text-[#5C6470] cursor-pointer select-none"
                  >
                    Recordarme
                  </label>
                </div>
                <Link
                  href="/auth/basic/forgot-password"
                  className="text-[11.5px] font-semibold leading-none text-[#1D61E7] hover:underline whitespace-nowrap"
                >
                  ¿Olvidaste tu clave?
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="submit"
                disabled={loginLoading}
                style={PRIMARY_BTN_STYLE}
                className={PRIMARY_BTN_CLASS}
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Ingresando...</span>
                  </>
                ) : (
                  <span>Iniciar sesión</span>
                )}
              </button>

              {/* Divisor "O ingresa con" */}
              <div className="flex flex-col gap-2.5 w-full">
                <div className="flex items-center gap-3 w-full">
                  <div className="h-px flex-1 bg-[#E8ECF2]" />
                  <span className="text-[11.5px] font-normal leading-none text-[#7A8291] whitespace-nowrap">
                    O ingresa con
                  </span>
                  <div className="h-px flex-1 bg-[#E8ECF2]" />
                </div>

                {/* 4 botones de ícono en fila (Version 5) */}
                <div className="flex items-center gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => handleSocialToast("Google")}
                    aria-label="Continuar con Google"
                    className={SOCIAL_BTN_CLASS}
                  >
                    <GoogleIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialToast("Facebook")}
                    aria-label="Continuar con Facebook"
                    className={SOCIAL_BTN_CLASS}
                  >
                    <FacebookIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialToast("Apple")}
                    aria-label="Continuar con Apple"
                    className={SOCIAL_BTN_CLASS}
                  >
                    <AppleIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSocialToast("teléfono")}
                    aria-label="Continuar con teléfono"
                    className={SOCIAL_BTN_CLASS}
                  >
                    <Smartphone
                      className="size-[18px] text-[#1A1C1E]"
                      strokeWidth={1.7}
                    />
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          /* ================= REGISTRO VERSION 5 COMPACTO ================= */
          <form onSubmit={handleRegistro} className="w-full flex flex-col gap-3.5">
            <div className="flex flex-col gap-2.5">
              {regError && (
                <div className="p-2 text-[11.5px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-[9px] flex items-center gap-2">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{regError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="m-reg-nombres" className={LABEL_CLASS}>
                    Nombres
                  </label>
                  <input
                    id="m-reg-nombres"
                    type="text"
                    autoComplete="given-name"
                    placeholder="Juan"
                    value={nombres}
                    onChange={(e) => setNombres(e.target.value)}
                    required
                    disabled={regLoading}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="m-reg-apellidos" className={LABEL_CLASS}>
                    Apellidos
                  </label>
                  <input
                    id="m-reg-apellidos"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Pérez"
                    value={apellidos}
                    onChange={(e) => setApellidos(e.target.value)}
                    required
                    disabled={regLoading}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="m-reg-email" className={LABEL_CLASS}>
                  Correo electrónico
                </label>
                <input
                  id="m-reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="tucorreo@ejemplo.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                  disabled={regLoading}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="m-reg-telefono" className={LABEL_CLASS}>
                  Número de celular
                </label>
                <div className="flex items-center h-[40px] w-full rounded-[10px] border border-[#E5E9F0] bg-white overflow-hidden shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus-within:border-[#1D61E7] focus-within:ring-2 focus-within:ring-[#1D61E7]/15 transition">
                  <div className="h-full px-2.5 border-r border-[#E5E9F0] bg-white flex items-center gap-1 shrink-0 select-none">
                    <PeruFlag className="w-[17px] h-[12px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)]" />
                    <ChevronDown className="size-3 text-[#5C6470]" />
                  </div>
                  <span className="pl-2.5 pr-1 text-[13.5px] font-medium text-[#5C6470] select-none shrink-0">
                    +51
                  </span>
                  <input
                    id="m-reg-telefono"
                    type="tel"
                    autoComplete="tel"
                    placeholder="987 654 321"
                    maxLength={12}
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    disabled={regLoading}
                    className="h-full w-full pr-[12px] text-[13.5px] font-medium tracking-[-0.01em] text-[#1A1C1E] placeholder:text-[#A3ACB8] bg-transparent focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="m-reg-password" className={LABEL_CLASS}>
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      id="m-reg-password"
                      type={showRegPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Mín. 6 caract."
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                      disabled={regLoading}
                      className={`${INPUT_CLASS} pr-9`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={
                        showRegPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A3ACB8] hover:text-[#5C6470] p-0.5 cursor-pointer"
                    >
                      {showRegPassword ? (
                        <Eye className="size-[15px]" />
                      ) : (
                        <EyeOff className="size-[15px]" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="m-reg-confirm" className={LABEL_CLASS}>
                    Confirmar
                  </label>
                  <div className="relative">
                    <input
                      id="m-reg-confirm"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Repite clave"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      disabled={regLoading}
                      className={`${INPUT_CLASS} pr-9`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A3ACB8] hover:text-[#5C6470] p-0.5 cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <Eye className="size-[15px]" />
                      ) : (
                        <EyeOff className="size-[15px]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={regLoading}
              style={PRIMARY_BTN_STYLE}
              className={PRIMARY_BTN_CLASS}
            >
              {regLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Creando cuenta...</span>
                </>
              ) : (
                <span>Registrarme</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
