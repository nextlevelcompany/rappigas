package com.pidegas.modulos.empresas.controlador;

import com.pidegas.modulos.analytics.aplicacion.AnalyticsServicio;
import com.pidegas.modulos.analytics.dto.DashboardEmpresaDto;
import com.pidegas.modulos.empresas.aplicacion.EmpresaServicio;
import com.pidegas.modulos.empresas.dominio.EstadoEmpresa;
import com.pidegas.modulos.empresas.dto.CambiarEstadoEmpresaDto;
import com.pidegas.modulos.empresas.dto.CambiarPasswordEmpresaDto;
import com.pidegas.modulos.empresas.dto.EmpresaDetalleDto;
import com.pidegas.modulos.identidad.aplicacion.AutenticacionServicio;
import com.pidegas.modulos.identidad.dto.RespuestaAutenticacionDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/empresas")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Super Admin - Empresas", description = "Endpoints de administración global para supervisar y aprobar distribuidoras")
public class AdminEmpresaControlador {

    private final EmpresaServicio empresaServicio;
    private final AnalyticsServicio analyticsServicio;
    private final AutenticacionServicio autenticacionServicio;

    public AdminEmpresaControlador(
            EmpresaServicio empresaServicio,
            AnalyticsServicio analyticsServicio,
            AutenticacionServicio autenticacionServicio) {
        this.empresaServicio = empresaServicio;
        this.analyticsServicio = analyticsServicio;
        this.autenticacionServicio = autenticacionServicio;
    }

    @GetMapping
    @Operation(summary = "Listado administrativo de empresas", description = "Lista todas las empresas con filtro opcional por estado (PENDIENTE, APROBADA, etc.).")
    public ResponseEntity<List<EmpresaDetalleDto>> listarEmpresas(
            @RequestParam(required = false) EstadoEmpresa estado) {
        return ResponseEntity.ok(empresaServicio.listarEmpresasAdmin(estado));
    }

    @GetMapping("/{publicId}")
    @Operation(summary = "Detalle administrativo de empresa", description = "Obtiene los detalles completos de una empresa por su UUID.")
    public ResponseEntity<EmpresaDetalleDto> obtenerEmpresa(@PathVariable UUID publicId) {
        return ResponseEntity.ok(empresaServicio.obtenerPorPublicId(publicId));
    }

    @GetMapping("/{publicId}/metricas")
    @Operation(summary = "Métricas y estadísticas de una distribuidora", description = "Obtiene las métricas de ventas, pedidos y stock de una empresa específica para supervisión.")
    public ResponseEntity<DashboardEmpresaDto> obtenerMetricasEmpresa(@PathVariable UUID publicId) {
        Long tenantId = empresaServicio.obtenerIdPorPublicId(publicId);
        return ResponseEntity.ok(analyticsServicio.obtenerDashboardEmpresa(tenantId));
    }

    @PatchMapping("/{publicId}/estado")
    @Operation(summary = "Aprobar / Suspender / Rechazar empresa", description = "Cambia el estado de afiliación de una empresa en la plataforma.")
    public ResponseEntity<EmpresaDetalleDto> cambiarEstado(
            @PathVariable UUID publicId,
            @Valid @RequestBody CambiarEstadoEmpresaDto dto) {
        return ResponseEntity.ok(empresaServicio.cambiarEstadoEmpresa(publicId, dto.nuevoEstado()));
    }

    @PatchMapping("/{publicId}/password")
    @Operation(summary = "Cambiar contraseña del administrador de la distribuidora", description = "Permite al Super Administrador cambiar la contraseña de acceso de una empresa registrada.")
    public ResponseEntity<Map<String, String>> cambiarPassword(
            @PathVariable UUID publicId,
            @Valid @RequestBody CambiarPasswordEmpresaDto dto) {
        empresaServicio.cambiarPasswordAdminEmpresa(publicId, dto.nuevaPassword());
        return ResponseEntity.ok(Map.of(
                "mensaje", "Contraseña del administrador de la distribuidora actualizada exitosamente",
                "empresaId", publicId.toString()
        ));
    }

    @PostMapping("/{publicId}/acceder")
    @Operation(
            summary = "Entrar al panel de cualquier distribuidora (Supervisión Admin)",
            description = "Emite una sesión operativa como la distribuidora seleccionada para ver y gestionar sus pedidos exactamente como la ve ella."
    )
    public ResponseEntity<RespuestaAutenticacionDto> accederComoEmpresa(
            @PathVariable UUID publicId,
            @AuthenticationPrincipal String emailAdmin) {
        return ResponseEntity.ok(autenticacionServicio.accederComoEmpresa(publicId, emailAdmin));
    }
}
