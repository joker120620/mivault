# MyVault

Aplicación web de almacenamiento personal en la nube construida con **HTML, CSS y JavaScript vanilla** en el frontend, **Node.js + Express 5** en el backend y **MySQL** como base de datos.

## Características principales

- Autenticación con **JWT** y contraseñas cifradas con **bcrypt**.
- **Panel responsive** adaptado a escritorio, tablet y móvil (sin frameworks CSS).
- **Personalización de interfaz**: 6 paletas de color (*Morado, Azul, Verde, Rosa, Naranja y Turquesa*) y **modo oscuro**, persistidos en `localStorage`.
- **Iconos adaptables**: los SVG se ajustan automáticamente al tema activo y al modo oscuro.
- Gestión de archivos: subida de **fotos** y **videos**, vista pública (*Descubrir*), búsqueda, estado `public` / `private` / `deleted` y **papelera**.
- Protección de archivos en `/uploads` mediante validación de `Referer` y autenticación JWT.

## Estructura del proyecto

```text
mivault/
├── index.js                 # Servidor Express, CORS, /uploads protegido y manejo 404
├── config/db.js             # Conexión a MySQL (variables de entorno)
├── routes/routes.js         # Endpoints REST
├── controllers/             # Lógica de negocio (auth, usuarios, archivos, búsqueda)
├── DATABASE.sql             # Esquema de base de datos db_myvault
├── public/                  # Frontend vanilla (HTML, CSS, JS, assets)
│   ├── index.html           # Login y registro
│   ├── styles.css
│   ├── script.js
│   └── sources/
│       ├── dashboard.html
│       ├── styleDashboard.css
│       ├── scriptDashboard.js
│       ├── renders/         # Renderizado de secciones
│       └── utils/           # Modales, peticiones HTTP y themeManager.js
└── documentacion/           # Documentación técnica, diagramas Mermaid, PNG y Word (.docx)
```

## Requisitos e instalación

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   npm install
   ```
2. **Importar la base de datos:**
   Ejecuta `DATABASE.sql` en tu servidor MySQL para crear `db_myvault` y sus tablas (`tbl_users`, `tbl_documents`, `tbl_images`, `tbl_videos`).
3. **Configurar variables de entorno (`.env`):**
   ```env
   DB_HOST=localhost
   DB_USER=tu_usuario
   DB_PASSWORD=tu_contraseña
   DB_NAME=db_myvault
   DB_PORT=3306
   ```
4. **Iniciar en desarrollo:**
   ```bash
   npm run dev
   ```
   El servidor correrá en `http://0.0.0.0:3000`.

## Documentación y diagramas

Toda la documentación se encuentra en [`documentacion/`](./documentacion/):
- **Diagramas Mermaid:** `documentacion/diagramas/`
- **Imágenes PNG:** `documentacion/imagenes/`
- **Documentos Word (`.docx`):** `documentacion/word/`

![Arquitectura General](./documentacion/imagenes/01_arquitectura_general.png)

## Licencia

ISC
