# Kargar Motors – Aplicación de Financiamiento (Percy)

Pequeña web para recopilar aplicaciones. Incluye subida de estados de cuenta y envío por correo electrónico.

## Requisitos
- Node.js 18+
- Una cuenta SMTP (por ejemplo, Gmail con contraseña de aplicación)

## Configuración
1. Copia `.env.example` a `.env` y completa tus datos SMTP.
2. En `.env`, fija `RECIPIENT_EMAIL` al correo de Percy donde se recibirán las aplicaciones.
3. (Opcional) Ajusta `MAX_FILE_SIZE` (bytes).

## Ejecutar
```bash
npm install
npm run start
```
Abre: http://localhost:3000

## Producción
Usa un *reverse proxy* con HTTPS (Nginx/Cloudflare) para proteger la información. No guardamos archivos en disco; se envían como adjuntos vía email.

## Seguridad y privacidad
- Habilita HTTPS siempre que esté en internet.
- Limita el tamaño y tipo de archivos.
- Considera cifrar el correo y usar almacenamiento seguro si vas a persistir datos sensibles.
