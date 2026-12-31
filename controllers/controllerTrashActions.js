import fs from "fs";
import path from "path";
import { db } from "../config/db.js";

const FILE_TYPE_MAP = {
  photo: {
    table: "tbl_images",
    colId: "id_image",
    colStatus: "status_image",
    colUser: "user_id_image",
    pathCols: ["file_path_image", "file_path_thumbnail"],
  },
  image: {
    table: "tbl_images",
    colId: "id_image",
    colStatus: "status_image",
    colUser: "user_id_image",
    pathCols: ["file_path_image", "file_path_thumbnail"],
  },
  video: {
    table: "tbl_videos",
    colId: "id_video",
    colStatus: "status_video",
    colUser: "user_id_video",
    pathCols: ["file_path_video", "thumbnail_path_video"],
  },
  document: {
    table: "tbl_documents",
    colId: "id_document",
    colStatus: "status_document",
    colUser: "user_id_document",
    pathCols: ["file_path_document"],
  },
};

function deletePhysicalFile(dbFilePath) {
  if (!dbFilePath || typeof dbFilePath !== "string") return;
  try {
    const uploadsDir = path.resolve(process.cwd(), "uploads");
    const relativePath = dbFilePath.replace(/^\/+/, "");
    const targetPath = path.resolve(process.cwd(), relativePath);

    // Evitar borrar rutas fuera de la carpeta uploads
    if (!targetPath.startsWith(uploadsDir + path.sep)) return;

    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
  } catch (err) {
    console.error("Error al eliminar archivo físico:", dbFilePath, err);
  }
}

export async function restoreTrashFiles(items, userId) {
  try {
    if (!Array.isArray(items) || items.length === 0) {
      return { success: false, error: "NoItems" };
    }

    const grouped = {
      image: [],
      video: [],
      document: [],
    };

    items.forEach((item) => {
      if (!item || item.id === undefined || item.id === null) return;
      const rawType = String(item.type || "").toLowerCase();
      if (rawType === "photo" || rawType === "image") {
        grouped.image.push(item.id);
      } else if (rawType === "video") {
        grouped.video.push(item.id);
      } else if (rawType === "document") {
        grouped.document.push(item.id);
      }
    });

    let totalRestored = 0;

    for (const [type, ids] of Object.entries(grouped)) {
      if (ids.length === 0) continue;
      const config = FILE_TYPE_MAP[type];
      const sql = `
        UPDATE ${config.table}
        SET ${config.colStatus} = 'private'
        WHERE ${config.colId} IN (?)
          AND ${config.colUser} = ?
          AND ${config.colStatus} = 'deleted'
      `;
      const [result] = await db.query(sql, [ids, userId]);
      totalRestored += result.affectedRows || 0;
    }

    if (totalRestored > 0) {
      return {
        success: true,
        restored: totalRestored,
        message: `${totalRestored} elementos restaurados correctamente`,
      };
    }

    return {
      success: false,
      error: "No se encontraron elementos para restaurar",
    };
  } catch (error) {
    console.error("Error al restaurar archivos:", error);
    return { success: false, error: "dbFail" };
  }
}

export async function emptyTrashUser(userId) {
  try {
    let totalDeleted = 0;
    const filesToDelete = [];

    for (const key of ["image", "video", "document"]) {
      const config = FILE_TYPE_MAP[key];
      const selectCols = config.pathCols.join(", ");

      const [rows] = await db.query(
        `SELECT ${selectCols} FROM ${config.table} WHERE ${config.colUser} = ? AND ${config.colStatus} = 'deleted'`,
        [userId],
      );

      rows.forEach((row) => {
        config.pathCols.forEach((col) => {
          if (row[col]) filesToDelete.push(row[col]);
        });
      });

      const [result] = await db.query(
        `DELETE FROM ${config.table} WHERE ${config.colUser} = ? AND ${config.colStatus} = 'deleted'`,
        [userId],
      );

      totalDeleted += result.affectedRows || 0;
    }

    filesToDelete.forEach((filePath) => deletePhysicalFile(filePath));

    return {
      success: true,
      deleted: totalDeleted,
      message:
        totalDeleted > 0
          ? `Papelera vaciada (${totalDeleted} elementos eliminados)`
          : "La papelera ya estaba vacía",
    };
  } catch (error) {
    console.error("Error al vaciar papelera:", error);
    return { success: false, error: "dbFail" };
  }
}
