"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Search } from "lucide-react";
import { toast } from "sonner";
import { LoginForm } from "@/components/login-form";
import { RegistroClienteForm } from "@/components/registro-cliente-form";

type VistaMobile = "uber" | "email" | "registro";

export function MobileLoginUber({
  initialTab = "login",
}: {
  initialTab?: "login" | "registro";
}) {
  const router = useRouter();
  const [vista, setVista] = useState<VistaMobile>(
    initialTab === "registro" ? "registro" : "uber"
  );

  const handleGoogle = () => {
    toast.info("Ingreso con Google", {
      description:
        "Para habilitar Google OAuth se requieren credenciales en Google Cloud Console. Por ahora ingresa con tu correo.",
    });
  };

  const handleApple = () => {
    toast.info("Ingreso con Apple", {
      description:
        "El inicio de sesión con Apple estará disponible próximamente en la app. Por ahora ingresa con tu correo.",
    });
  };

  if (vista === "email" || vista === "registro") {
    return (
      <div className="lg:hidden min-h-svh w-full bg-[#fdfdfd] dark:bg-neutral-950 flex flex-col px-4 pt-6 pb-8">
        <div className="w-full max-w-[420px] mx-auto flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={() => setVista("uber")}
              aria-label="Volver"
              className="size-9 rounded-full bg-[#e9e9e9] dark:bg-neutral-800 text-black dark:text-white flex items-center justify-center active:scale-95 transition"
            >
              <ArrowLeft className="size-4" />
            </button>
            <Link href="/" className="inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/img/logo/Logo_rappi_gas.png"
                alt="Logo RappiGas"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <div className="size-9" aria-hidden="true" />
          </div>

          <div className="mb-5">
            <h1 className="text-[20px] font-semibold tracking-[-0.32px] text-black dark:text-white">
              {vista === "email" ? "Ingresa con tu correo" : "Crea tu cuenta"}
            </h1>
            <p className="text-[13px] text-[#7b7b7b] mt-1">
              {vista === "email"
                ? "Usa tu correo y contraseña para entrar a RappiGas."
                : "Regístrate para pedir gas y acumular RappiPuntos."}
            </p>
          </div>

          {vista === "email" ? (
            <LoginForm onSwitchToRegister={() => setVista("registro")} />
          ) : (
            <RegistroClienteForm onSwitchToLogin={() => setVista("email")} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="lg:hidden min-h-svh w-full bg-[#fdfdfd] dark:bg-neutral-950 flex flex-col justify-between px-[14px] pt-10 pb-8 font-sans">
      <div className="w-full max-w-[420px] mx-auto flex flex-col gap-[15px]">
        {/* Marca y título */}
        <div className="flex flex-col items-start gap-[13px]">
          <Link href="/" className="inline-flex items-center mb-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/img/logo/Logo_rappi_gas.png"
              alt="Logo RappiGas"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <h1 className="text-[18px] leading-[21px] font-normal tracking-[-0.32px] text-black dark:text-white">
            Inicia sesión en RappiGas
          </h1>
        </div>

        {/* Acción principal real: Correo */}
        <button
          type="button"
          onClick={() => setVista("email")}
          className="bg-black dark:bg-white text-white dark:text-black h-[46px] w-full rounded-[7px] px-[16px] py-[8px] flex items-center justify-center gap-[8px] text-[14px] leading-[21px] font-medium tracking-[-0.32px] cursor-pointer active:scale-[0.99] transition"
        >
          <Mail className="size-[19px] shrink-0" />
          <span>Continuar con Correo</span>
        </button>

        {/* Divisor "o" */}
        <div className="flex items-center gap-[6px] w-full py-0.5">
          <div className="h-px flex-1 bg-[#ababab]/70" />
          <span className="text-[13px] leading-[21px] text-[#ababab] tracking-[-0.32px]">
            o
          </span>
          <div className="h-px flex-1 bg-[#b0b0b0]/70" />
        </div>

        {/* Botones sociales */}
        <div className="flex flex-col gap-[6px] w-full">
          <button
            type="button"
            onClick={handleGoogle}
            className="bg-[#e9e9e9] dark:bg-neutral-800 h-[46px] w-full rounded-[7px] px-[16px] py-[8px] flex items-center justify-center gap-[8px] text-[14px] leading-[21px] font-medium tracking-[-0.32px] text-black dark:text-white cursor-pointer active:scale-[0.99] transition"
          >
            <svg className="size-[20px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
            <span>Continuar con Google</span>
          </button>

          <button
            type="button"
            onClick={handleApple}
            className="bg-[#e9e9e9] dark:bg-neutral-800 h-[46px] w-full rounded-[7px] px-[16px] py-[8px] flex items-center justify-center gap-[8px] text-[14px] leading-[21px] font-medium tracking-[-0.32px] text-black dark:text-white cursor-pointer active:scale-[0.99] transition"
          >
            <svg
              className="size-[20px] shrink-0 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            <span>Continuar con Apple</span>
          </button>
        </div>

        {/* Segundo divisor "o" */}
        <div className="flex items-center gap-[6px] w-full py-0.5">
          <div className="h-px flex-1 bg-[#ababab]/70" />
          <span className="text-[13px] leading-[21px] text-[#ababab] tracking-[-0.32px]">
            o
          </span>
          <div className="h-px flex-1 bg-[#b0b0b0]/70" />
        </div>

        {/* Buscar mi cuenta / Crear cuenta */}
        <button
          type="button"
          onClick={() => setVista("email")}
          className="mx-auto inline-flex items-center gap-[10px] py-1 text-[15px] leading-[21px] font-medium tracking-[-0.5px] text-black dark:text-white cursor-pointer active:opacity-70 transition"
        >
          <Search className="size-[17px]" strokeWidth={2} />
          <span>Buscar mi cuenta</span>
        </button>

        <p className="text-center text-[13px] text-[#7b7b7b]">
          ¿Nuevo en RappiGas?{" "}
          <button
            type="button"
            onClick={() => setVista("registro")}
            className="font-semibold text-black dark:text-white underline underline-offset-4 cursor-pointer"
          >
            Crear cuenta
          </button>
        </p>

        {/* Texto legal */}
        <p className="mt-4 text-[11px] leading-[19px] font-medium tracking-[0.009px] text-[#7b7b7b]">
          Al continuar, aceptas los términos y condiciones de RappiGas y sus
          distribuidores afiliados.
        </p>
      </div>

      {/* Botón circular atrás */}
      <div className="w-full max-w-[420px] mx-auto pt-10">
        <button
          type="button"
          onClick={() => router.push("/")}
          aria-label="Volver al inicio"
          className="size-[36px] rounded-full bg-[#e9e9e9] dark:bg-neutral-800 text-black dark:text-white flex items-center justify-center cursor-pointer active:scale-95 transition"
        >
          <ArrowLeft className="size-4" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
