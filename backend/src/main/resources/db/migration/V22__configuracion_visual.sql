-- V22: Configuración visual global del sistema (tema, colores, escalas y WhatsApp)
CREATE TABLE IF NOT EXISTS configuracion_visual (
    id                 BIGINT       PRIMARY KEY,
    theme              VARCHAR(50)  NOT NULL DEFAULT '',
    primary_color      VARCHAR(30)  NOT NULL DEFAULT '#14A3A8',
    radius             VARCHAR(20)  NOT NULL DEFAULT '0.625rem',
    font_scale         INTEGER      NOT NULL DEFAULT 100,
    sidebar_font_scale INTEGER      NOT NULL DEFAULT 100,
    content_font_scale INTEGER      NOT NULL DEFAULT 100,
    sidebar_icon_color VARCHAR(30)  NOT NULL DEFAULT 'default',
    whatsapp_number    VARCHAR(40)  NOT NULL DEFAULT '51999999999',
    whatsapp_message   TEXT         NOT NULL DEFAULT 'Hola RappiGas, deseo pedir un balón de gas',
    whatsapp_enabled   BOOLEAN      NOT NULL DEFAULT TRUE,
    updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO configuracion_visual (
    id,
    theme,
    primary_color,
    radius,
    font_scale,
    sidebar_font_scale,
    content_font_scale,
    sidebar_icon_color,
    whatsapp_number,
    whatsapp_message,
    whatsapp_enabled
)
VALUES (
    1,
    '',
    '#14A3A8',
    '0.625rem',
    100,
    100,
    100,
    'default',
    '51999999999',
    'Hola RappiGas, deseo pedir un balón de gas',
    TRUE
)
ON CONFLICT (id) DO NOTHING;
