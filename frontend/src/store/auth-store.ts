import { create } from "zustand";
import { RespuestaAutenticacion } from "@/librerias/api/auth.api";

export interface UsuarioSesion {
  publicId: string;
  email: string;
  nombres: string;
  apellidos: string;
  telefono?: string | null;
  rol: "CLIENTE" | "EMPRESA" | "REPARTIDOR" | "ADMIN";
  tenantId?: number | null;
}

export interface SesionAdminRespaldo {
  accessToken: string;
  refreshToken: string;
  usuario: UsuarioSesion;
}

export interface EmpresaSupervisadaInfo {
  publicId: string;
  nombreComercial: string;
  ruc?: string;
}

const KEY_ADMIN_BACKUP = "pidegas_admin_backup_session";
const KEY_EMPRESA_SUPERVISADA = "pidegas_empresa_supervisada";

interface EstadoAutenticacion {
  accessToken: string | null;
  refreshToken: string | null;
  usuario: UsuarioSesion | null;
  estaAutenticado: boolean;
  cargando: boolean;

  // Modo supervisión Admin -> Distribuidora
  sesionAdminRespaldo: SesionAdminRespaldo | null;
  empresaSupervisada: EmpresaSupervisadaInfo | null;

  establecerSesion: (datos: RespuestaAutenticacion) => void;
  iniciarSupervisionEmpresa: (
    datosEmpresa: RespuestaAutenticacion,
    empresaInfo: EmpresaSupervisadaInfo
  ) => void;
  salirSupervisionEmpresa: () => boolean;
  actualizarUsuario: (nuevosDatos: Partial<UsuarioSesion>) => void;
  cerrarSesion: () => void;
  cargarSesionDesdeStorage: () => void;
}

const estadoInicial = {
  accessToken: null,
  refreshToken: null,
  usuario: null,
  estaAutenticado: false,
  cargando: true,
  sesionAdminRespaldo: null,
  empresaSupervisada: null,
};

export const useAuthStore = create<EstadoAutenticacion>((set, get) => ({
  ...estadoInicial,

  establecerSesion: (datos: RespuestaAutenticacion) => {
    const usuarioObj: UsuarioSesion = {
      publicId: datos.publicId,
      email: datos.email,
      nombres: datos.nombres,
      apellidos: datos.apellidos,
      rol: datos.rol,
      tenantId: datos.tenantId,
    };

    if (typeof window !== "undefined") {
      localStorage.setItem("pidegas_access_token", datos.accessToken);
      localStorage.setItem("pidegas_refresh_token", datos.refreshToken);
      localStorage.setItem("pidegas_usuario", JSON.stringify(usuarioObj));
      // Al cambiar sesión normalmente, limpiar supervisión previa
      localStorage.removeItem(KEY_ADMIN_BACKUP);
      localStorage.removeItem(KEY_EMPRESA_SUPERVISADA);
    }

    set({
      accessToken: datos.accessToken,
      refreshToken: datos.refreshToken,
      usuario: usuarioObj,
      estaAutenticado: true,
      cargando: false,
      sesionAdminRespaldo: null,
      empresaSupervisada: null,
    });
  },

  iniciarSupervisionEmpresa: (
    datosEmpresa: RespuestaAutenticacion,
    empresaInfo: EmpresaSupervisadaInfo
  ) => {
    const estadoActual = get();
    let respaldo: SesionAdminRespaldo | null = estadoActual.sesionAdminRespaldo;

    if (!respaldo && estadoActual.usuario?.rol === "ADMIN" && estadoActual.accessToken) {
      respaldo = {
        accessToken: estadoActual.accessToken,
        refreshToken: estadoActual.refreshToken || "",
        usuario: estadoActual.usuario,
      };
    }

    const usuarioEmpresa: UsuarioSesion = {
      publicId: datosEmpresa.publicId,
      email: datosEmpresa.email,
      nombres: datosEmpresa.nombres,
      apellidos: datosEmpresa.apellidos,
      rol: datosEmpresa.rol,
      tenantId: datosEmpresa.tenantId,
    };

    if (typeof window !== "undefined") {
      if (respaldo) {
        localStorage.setItem(KEY_ADMIN_BACKUP, JSON.stringify(respaldo));
      }
      localStorage.setItem(KEY_EMPRESA_SUPERVISADA, JSON.stringify(empresaInfo));
      localStorage.setItem("pidegas_access_token", datosEmpresa.accessToken);
      localStorage.setItem("pidegas_refresh_token", datosEmpresa.refreshToken);
      localStorage.setItem("pidegas_usuario", JSON.stringify(usuarioEmpresa));
    }

    set({
      accessToken: datosEmpresa.accessToken,
      refreshToken: datosEmpresa.refreshToken,
      usuario: usuarioEmpresa,
      estaAutenticado: true,
      cargando: false,
      sesionAdminRespaldo: respaldo,
      empresaSupervisada: empresaInfo,
    });
  },

  salirSupervisionEmpresa: () => {
    const estadoActual = get();
    let respaldo = estadoActual.sesionAdminRespaldo;

    if (!respaldo && typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(KEY_ADMIN_BACKUP);
        if (raw) respaldo = JSON.parse(raw);
      } catch {
        // noop
      }
    }

    if (!respaldo) return false;

    if (typeof window !== "undefined") {
      localStorage.setItem("pidegas_access_token", respaldo.accessToken);
      localStorage.setItem("pidegas_refresh_token", respaldo.refreshToken);
      localStorage.setItem("pidegas_usuario", JSON.stringify(respaldo.usuario));
      localStorage.removeItem(KEY_ADMIN_BACKUP);
      localStorage.removeItem(KEY_EMPRESA_SUPERVISADA);
    }

    set({
      accessToken: respaldo.accessToken,
      refreshToken: respaldo.refreshToken,
      usuario: respaldo.usuario,
      estaAutenticado: true,
      cargando: false,
      sesionAdminRespaldo: null,
      empresaSupervisada: null,
    });

    return true;
  },

  actualizarUsuario: (nuevosDatos) => {
    set((state) => {
      if (!state.usuario) return state;
      const actualizado = { ...state.usuario, ...nuevosDatos };
      if (typeof window !== "undefined") {
        localStorage.setItem("pidegas_usuario", JSON.stringify(actualizado));
      }
      return { usuario: actualizado };
    });
  },

  cerrarSesion: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("pidegas_access_token");
      localStorage.removeItem("pidegas_refresh_token");
      localStorage.removeItem("pidegas_usuario");
      localStorage.removeItem(KEY_ADMIN_BACKUP);
      localStorage.removeItem(KEY_EMPRESA_SUPERVISADA);
    }

    set({
      accessToken: null,
      refreshToken: null,
      usuario: null,
      estaAutenticado: false,
      cargando: false,
      sesionAdminRespaldo: null,
      empresaSupervisada: null,
    });
  },

  cargarSesionDesdeStorage: () => {
    if (typeof window === "undefined") {
      set({ cargando: false });
      return;
    }

    const token = localStorage.getItem("pidegas_access_token");
    const refresh = localStorage.getItem("pidegas_refresh_token");
    const usuarioStr = localStorage.getItem("pidegas_usuario");
    const backupStr = localStorage.getItem(KEY_ADMIN_BACKUP);
    const empSupStr = localStorage.getItem(KEY_EMPRESA_SUPERVISADA);

    let sesionAdminRespaldo: SesionAdminRespaldo | null = null;
    let empresaSupervisada: EmpresaSupervisadaInfo | null = null;

    if (backupStr) {
      try {
        sesionAdminRespaldo = JSON.parse(backupStr);
      } catch {
        localStorage.removeItem(KEY_ADMIN_BACKUP);
      }
    }
    if (empSupStr) {
      try {
        empresaSupervisada = JSON.parse(empSupStr);
      } catch {
        localStorage.removeItem(KEY_EMPRESA_SUPERVISADA);
      }
    }

    if (token && usuarioStr) {
      try {
        const usuario = JSON.parse(usuarioStr);
        set({
          accessToken: token,
          refreshToken: refresh,
          usuario,
          estaAutenticado: true,
          cargando: false,
          sesionAdminRespaldo,
          empresaSupervisada,
        });
        return;
      } catch {
        localStorage.removeItem("pidegas_usuario");
      }
    }

    set({ cargando: false });
  },
}));
