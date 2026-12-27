# Flujo de Autenticación y Permisos

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend
    participant API as Express (routes/routes.js)
    participant AUTH as Middleware auth
    participant DB as MySQL

    U->>FE: Ingresa correo y contraseña
    FE->>API: POST /api/login (línea 31)
    API->>DB: Verifica credenciales (bcrypt)
    DB-->>API: Datos usuario
    API-->>FE: Token JWT + info usuario
    FE->>FE: Guarda token en localStorage/sessionStorage

    U->>FE: Solicita recurso protegido (ej. fotos)
    FE->>API: POST /api/files/photo + Authorization: Bearer JWT
    API->>AUTH: Verifica JWT (controllerAuthToken.js)
    alt Token válido
        AUTH-->>API: next() con req.user
        API-->>FE: Datos del usuario
    else Token inválido o ausente
        AUTH-->>FE: 401 / Acceso denegado
    end
```

## Reglas de Permisos
- **Rutas públicas:** `GET /`, `POST /api/login`, `POST /api/register`, `GET /api/files/public`.
- **Rutas protegidas con JWT (`auth`):** `/api/perfil/update`, `/api/search`, `/api/files/photo`, `/api/files/video`, `/api/files/getcard/card:id`, `/api/files/photo/upload`, `/api/files/video/upload`, `/api/files/delfiles`, `/api/files/trash`, `GET /uploads/:filename`.
- **Protección de imágenes estáticas (`index.js:25-39`):** Verifica que el header `Referer` contenga el `host` actual antes de servir `/uploads`.
