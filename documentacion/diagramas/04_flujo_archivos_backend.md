# Flujo de Gestión de Archivos (Backend)

```mermaid
flowchart TD
    A[Usuario en Dashboard] --> B{Acción}
    B -->|Subir foto| C["POST /api/files/photo/upload\n(routes.js:121)"]
    B -->|Subir video| D["POST /api/files/video/upload\n(routes.js:158)"]
    B -->|Ver públicos| E["GET /api/files/public\n(routes.js:84)"]
    B -->|Buscar| F["GET /api/search?q=&page=\n(routes.js:89)"]
    B -->|Eliminar| G["POST /api/files/delfiles\n(routes.js:196)"]
    B -->|Ver papelera| H["GET /api/files/trash\n(routes.js:203)"]

    C --> C1["multer.memoryStorage() -> uploadPhoto()"]
    D --> D1["multer.memoryStorage() -> uploadVideo()"]
    G --> G1["deleteFiles() -> estado 'deleted'"]
    H --> H1["getTrashUser() -> filtra 'deleted'"]
```
