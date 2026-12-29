package com.pidegas.modulos.configuracion.controlador;

import com.pidegas.modulos.configuracion.dominio.ConfiguracionVisual;
import com.pidegas.modulos.configuracion.dto.ConfiguracionVisualDto;
import com.pidegas.modulos.configuracion.repositorio.ConfiguracionVisualRepositorio;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@Tag(name = "Configuración Visual", description = "Tema, colores globales y configuración de WhatsApp compartida para todo el sistema")
public class ConfiguracionVisualControlador {

    private final ConfiguracionVisualRepositorio repositorio;

    public ConfiguracionVisualControlador(ConfiguracionVisualRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    private ConfiguracionVisual obtenerOCrear() {
        return repositorio.findById(1L).orElseGet(() -> repositorio.save(new ConfiguracionVisual()));
    }

    private ConfiguracionVisualDto aDto(ConfiguracionVisual cfg) {
        return new ConfiguracionVisualDto(
                cfg.getTheme(),
                cfg.getPrimaryColor(),
                cfg.getRadius(),
                cfg.getFontScale(),
                cfg.getSidebarFontScale(),
                cfg.getContentFontScale(),
                cfg.getSidebarIconColor(),
                cfg.getWhatsappNumber(),
                cfg.getWhatsappMessage(),
                cfg.getWhatsappEnabled(),
                cfg.getUpdatedAt()
        );
    }

    @GetMapping("/api/v1/publico/configuracion-visual")
    @Operation(summary = "Obtener configuración visual global", description = "Endpoint público para aplicar tema, color primario y escalas a todos los usuarios.")
    public ResponseEntity<ConfiguracionVisualDto> obtenerPublica() {
        return ResponseEntity.ok(aDto(obtenerOCrear()));
    }

    @PutMapping("/api/v1/admin/configuracion-visual")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Actualizar configuración visual global", description = "Persiste en PostgreSQL la configuración visual aplicada para todo el sistema.")
    public ResponseEntity<ConfiguracionVisualDto> actualizar(@RequestBody ConfiguracionVisualDto dto) {
        ConfiguracionVisual cfg = obtenerOCrear();

        if (dto.theme() != null) cfg.setTheme(dto.theme());
        if (dto.primaryColor() != null && !dto.primaryColor().isBlank()) cfg.setPrimaryColor(dto.primaryColor());
        if (dto.radius() != null && !dto.radius().isBlank()) cfg.setRadius(dto.radius());
        if (dto.fontScale() != null) cfg.setFontScale(Math.max(80, Math.min(130, dto.fontScale())));
        if (dto.sidebarFontScale() != null) cfg.setSidebarFontScale(Math.max(80, Math.min(130, dto.sidebarFontScale())));
        if (dto.contentFontScale() != null) cfg.setContentFontScale(Math.max(80, Math.min(130, dto.contentFontScale())));
        if (dto.sidebarIconColor() != null && !dto.sidebarIconColor().isBlank()) cfg.setSidebarIconColor(dto.sidebarIconColor());
        if (dto.whatsappNumber() != null) cfg.setWhatsappNumber(dto.whatsappNumber());
        if (dto.whatsappMessage() != null) cfg.setWhatsappMessage(dto.whatsappMessage());
        if (dto.whatsappEnabled() != null) cfg.setWhatsappEnabled(dto.whatsappEnabled());
        cfg.setUpdatedAt(LocalDateTime.now());

        return ResponseEntity.ok(aDto(repositorio.save(cfg)));
    }
}
