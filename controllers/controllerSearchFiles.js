import { db } from "../config/db.js";

export async function searchFilesInBd(
    query,
    page = 1,
    pageUsers = null,
    pageImages = null,
    pageVideos = null,
    pageDocuments = null
) {
    try {
        // Si no mandan una pagina especifica para un tipo, usamos la pagina general
        const paginaGeneral = Number(page) > 0 ? Number(page) : 1;
        const pUsers = Number(pageUsers) > 0 ? Number(pageUsers) : paginaGeneral;
        const pImages = Number(pageImages) > 0 ? Number(pageImages) : paginaGeneral;
        const pVideos = Number(pageVideos) > 0 ? Number(pageVideos) : paginaGeneral;
        const pDocuments = Number(pageDocuments) > 0 ? Number(pageDocuments) : paginaGeneral;

        const textoBuscar = `%${query}%`;

        // TOTALES REALES (no cambian al pasar de pagina)
        const [[totalUsersRow]] = await db.query(`
            SELECT COUNT(*) AS total FROM tbl_users WHERE name_user LIKE ? OR email_user LIKE ?
        `, [textoBuscar, textoBuscar]);

        const [[totalImagesRow]] = await db.query(`
            SELECT COUNT(*) AS total FROM tbl_images WHERE status_image = 'public' AND file_name_image LIKE ?
        `, [textoBuscar]);

        const [[totalVideosRow]] = await db.query(`
            SELECT COUNT(*) AS total FROM tbl_videos WHERE status_video = 'public' AND file_name_video LIKE ?
        `, [textoBuscar]);

        const [[totalDocumentsRow]] = await db.query(`
            SELECT COUNT(*) AS total FROM tbl_documents WHERE status_document = 'public' AND file_name_document LIKE ?
        `, [textoBuscar]);

        const totals = {
            users: totalUsersRow.total,
            images: totalImagesRow.total,
            videos: totalVideosRow.total,
            documents: totalDocumentsRow.total
        };

        // USUARIOS sin la contraseña ni datos privados
        const [users] = await db.query(`
            SELECT id_user, name_user, email_user FROM tbl_users WHERE name_user LIKE ? OR email_user LIKE ?
            ORDER BY created_at_user DESC
            LIMIT 10 OFFSET ?
        `, [textoBuscar, textoBuscar, (pUsers - 1) * 10]);

        // IMÁGENES
        const [images] = await db.query(`
            SELECT i.*, 
                   u.name_user AS owner_name,
                   u.email_user AS owner_email
            FROM tbl_images i
            JOIN tbl_users u ON i.user_id_image = u.id_user
            WHERE i.status_image = 'public' AND (i.file_name_image LIKE ?)
            ORDER BY i.created_at_image DESC
            LIMIT 10 OFFSET ?
        `, [textoBuscar, (pImages - 1) * 10]);

        // VIDEOS
        const [videos] = await db.query(`
            SELECT v.*, 
                   u.name_user AS owner_name,
                   u.email_user AS owner_email
            FROM tbl_videos v
            JOIN tbl_users u ON v.user_id_video = u.id_user
            WHERE v.status_video = 'public' AND (v.file_name_video LIKE ?)
            ORDER BY v.created_at_video DESC
            LIMIT 10 OFFSET ?
        `, [textoBuscar, (pVideos - 1) * 10]);

        // DOCUMENTOS
        const [documents] = await db.query(`
            SELECT d.*, 
                   u.name_user AS owner_name,
                   u.email_user AS owner_email
            FROM tbl_documents d
            JOIN tbl_users u ON d.user_id_document = u.id_user
            WHERE d.status_document = 'public' AND (d.file_name_document LIKE ?)
            ORDER BY d.created_at_document DESC
            LIMIT 10 OFFSET ?
        `, [textoBuscar, (pDocuments - 1) * 10]);

        return {
            ok: true,
            users,
            images,
            videos,
            documents,
            totals
        };

    } catch (error) {
        console.error(error);
        return { ok: false, msg: "Error en servidor" };
    }
}
