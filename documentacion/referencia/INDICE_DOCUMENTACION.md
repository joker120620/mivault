# Documentación de MyVault

Esta carpeta contiene toda la documentación técnica, diagramas Mermaid, gráficos PNG de alta resolución y documentos Word (`.docx`) multi-página del proyecto **MyVault**.

## Estructura

- `imagenes/` — 7 diagramas en formato PNG de alta resolución (`1600px` de ancho):
  - `01_arquitectura_general.png`: Arquitectura por capas (Cliente, Express, Controladores, MySQL, `uploads/`).
  - `02_base_de_datos_er.png`: Diagrama Entidad-Relación detallado de `db_myvault` (`DATABASE.sql`).
  - `03_flujo_autenticacion_y_permisos.png`: Diagrama de secuencia (registro, login, JWT y `/uploads`).
  - `04_flujo_archivos_backend.png`: Flujo de subida (`multer`, `sharp`, `ffmpeg`), búsqueda y papelera.
  - `05_mapa_endpoints_api.png`: Mapa visual de los 14 endpoints REST (`routes/routes.js`).
  - `06_arquitectura_frontend.png`: Módulos frontend vanilla, 6 paletas de tema, modo oscuro y breakpoints.
  - `07_ciclo_vida_archivo.png`: Ciclo de vida `ENUM('public','private','deleted')` y matriz de permisos.
- `diagramas/` — Fuentes editables en Mermaid (compatibles con GitHub, VS Code y Notion):
  - `01_arquitectura_general.md`
  - `02_base_de_datos_er.md`
  - `03_flujo_autenticacion_y_permisos.md`
  - `04_flujo_archivos_backend.md`
- `word/` — 4 documentos Microsoft Word (`.docx`) con portada, tablas, bloques de código, diagramas PNG incrustados, encabezados y pies con numeración de páginas:
  - `01_Documentacion_General_MyVault.docx`
  - `02_Documentacion_Backend_y_API.docx`
  - `03_Documentacion_Base_de_Datos.docx`
  - `04_Documentacion_Permisos_y_Flujos.docx`
