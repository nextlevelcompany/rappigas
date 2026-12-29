import { peticionHttp } from "./cliente-http";

export interface ConfiguracionVisualApiDto {
  theme?: string;
  primaryColor?: string;
  radius?: string;
  fontScale?: number;
  sidebarFontScale?: number;
  contentFontScale?: number;
  sidebarIconColor?: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  whatsappEnabled?: boolean;
  updatedAt?: string;
}

export const configuracionVisualApi = {
  obtenerPublica: () =>
    peticionHttp<ConfiguracionVisualApiDto>("/publico/configuracion-visual", {
      method: "GET",
      cache: "no-store",
    }),

  actualizarAdmin: (datos: ConfiguracionVisualApiDto) =>
    peticionHttp<ConfiguracionVisualApiDto>("/admin/configuracion-visual", {
      method: "PUT",
      datos,
    }),
};
