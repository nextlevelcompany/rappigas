package com.pidegas.modulos.configuracion.dominio;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "configuracion_visual")
public class ConfiguracionVisual {

    @Id
    private Long id = 1L;

    @Column(nullable = false, length = 50)
    private String theme = "";

    @Column(name = "primary_color", nullable = false, length = 30)
    private String primaryColor = "#14A3A8";

    @Column(nullable = false, length = 20)
    private String radius = "0.625rem";

    @Column(name = "font_scale", nullable = false)
    private Integer fontScale = 100;

    @Column(name = "sidebar_font_scale", nullable = false)
    private Integer sidebarFontScale = 100;

    @Column(name = "content_font_scale", nullable = false)
    private Integer contentFontScale = 100;

    @Column(name = "sidebar_icon_color", nullable = false, length = 30)
    private String sidebarIconColor = "default";

    @Column(name = "whatsapp_number", nullable = false, length = 40)
    private String whatsappNumber = "51999999999";

    @Column(name = "whatsapp_message", nullable = false, columnDefinition = "TEXT")
    private String whatsappMessage = "Hola RappiGas, deseo pedir un balón de gas";

    @Column(name = "whatsapp_enabled", nullable = false)
    private Boolean whatsappEnabled = true;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public ConfiguracionVisual() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTheme() {
        return theme;
    }

    public void setTheme(String theme) {
        this.theme = theme;
    }

    public String getPrimaryColor() {
        return primaryColor;
    }

    public void setPrimaryColor(String primaryColor) {
        this.primaryColor = primaryColor;
    }

    public String getRadius() {
        return radius;
    }

    public void setRadius(String radius) {
        this.radius = radius;
    }

    public Integer getFontScale() {
        return fontScale;
    }

    public void setFontScale(Integer fontScale) {
        this.fontScale = fontScale;
    }

    public Integer getSidebarFontScale() {
        return sidebarFontScale;
    }

    public void setSidebarFontScale(Integer sidebarFontScale) {
        this.sidebarFontScale = sidebarFontScale;
    }

    public Integer getContentFontScale() {
        return contentFontScale;
    }

    public void setContentFontScale(Integer contentFontScale) {
        this.contentFontScale = contentFontScale;
    }

    public String getSidebarIconColor() {
        return sidebarIconColor;
    }

    public void setSidebarIconColor(String sidebarIconColor) {
        this.sidebarIconColor = sidebarIconColor;
    }

    public String getWhatsappNumber() {
        return whatsappNumber;
    }

    public void setWhatsappNumber(String whatsappNumber) {
        this.whatsappNumber = whatsappNumber;
    }

    public String getWhatsappMessage() {
        return whatsappMessage;
    }

    public void setWhatsappMessage(String whatsappMessage) {
        this.whatsappMessage = whatsappMessage;
    }

    public Boolean getWhatsappEnabled() {
        return whatsappEnabled;
    }

    public void setWhatsappEnabled(Boolean whatsappEnabled) {
        this.whatsappEnabled = whatsappEnabled;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
