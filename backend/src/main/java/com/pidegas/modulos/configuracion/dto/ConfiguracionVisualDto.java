package com.pidegas.modulos.configuracion.dto;

import java.time.LocalDateTime;

public record ConfiguracionVisualDto(
        String theme,
        String primaryColor,
        String radius,
        Integer fontScale,
        Integer sidebarFontScale,
        Integer contentFontScale,
        String sidebarIconColor,
        String whatsappNumber,
        String whatsappMessage,
        Boolean whatsappEnabled,
        LocalDateTime updatedAt
) {
}
