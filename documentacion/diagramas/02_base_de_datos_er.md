# Diagrama Entidad-Relación — `db_myvault`

Referencia: `DATABASE.sql` (líneas 1–76).

```mermaid
erDiagram
    tbl_users ||--o{ tbl_documents : "posee"
    tbl_users ||--o{ tbl_images : "posee"
    tbl_users ||--o{ tbl_videos : "posee"

    tbl_users {
        int id_user PK
        varchar name_user UK
        varchar email_user UK
        varchar password_user
        datetime created_at_user
    }

    tbl_documents {
        int id_document PK
        int user_id_document FK
        varchar file_name_document
        varchar mime_type_document
        bigint file_size_document
        varchar file_path_document
        longblob data_document
        enum status_document "public | private | deleted"
        datetime created_at_document
    }

    tbl_images {
        int id_image PK
        int user_id_image FK
        varchar file_name_image
        varchar mime_type_image
        bigint file_size_image
        varchar file_path_image
        varchar file_path_thumbnail
        longblob data_image
        enum status_image "public | private | deleted"
        datetime created_at_image
    }

    tbl_videos {
        int id_video PK
        int user_id_video FK
        varchar file_name_video
        varchar mime_type_video
        bigint file_size_video
        varchar file_path_video
        longblob data_video
        varchar thumbnail_path_video
        int duration_video
        enum status_video "public | private | deleted"
        datetime created_at_video
    }
```
