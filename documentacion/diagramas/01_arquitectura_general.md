# Arquitectura General — MyVault

```mermaid
flowchart LR
    U[Usuario / Navegador] --> F["Frontend Vanilla\n(public/index.html,\ndashboard.html, CSS, JS)"]
    F -->|"HTTP / Fetch + JWT"| B["Backend Express\n(index.js:57)"]
    B --> R["Router\n(routes/routes.js)"]
    R --> C["Controllers\n(controllers/*.js)"]
    C --> DB[("MySQL\n(db_myvault)\nconfig/db.js:6")]
    C --> FS["Almacenamiento físico\n(uploads/)"]
    F -->|"Referer check\n(index.js:25)"| FS
```
