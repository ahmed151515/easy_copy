import { supabase } from "../db/supabase";
import { getHeaders } from "./get_headers";

interface FileCreateResult {
    id: string;
    name: string;
    size: number;
    url: string;
    token: string;
    path: string;
}

export type UploadProgressCallback = (percent: number) => void;

function uploadViaXhr(
    url: string,
    file: File,
    onProgress?: UploadProgressCallback,
): Promise<void> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", url);
        // xhr.setRequestHeader(
        //     "Content-Type",
        //     file.type || "application/octet-stream",
        // );
        if (onProgress && xhr.upload) {
            xhr.upload.onprogress = (e) => {
                if (e.lengthComputable) {
                    onProgress(Math.round((e.loaded / e.total) * 100));
                }
            };
        }
        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve();
            } else {
                reject(new Error(`Upload failed with status ${xhr.status}.`));
            }
        };
        xhr.onerror = () => reject(new Error("Upload failed."));
        xhr.onabort = () => reject(new Error("Upload aborted."));
        xhr.send(file);
    });
}

export class FileService {
    async post(file: File, onProgress?: UploadProgressCallback) {
        const res = await supabase.functions.invoke("files", {
            method: "POST",
            headers: getHeaders(),
            body: { name: file.name, size: file.size },
        });

        if (res.error) {
            return { data: null, error: res.error };
        }

        const resData = res.data as FileCreateResult;

        try {
            await uploadViaXhr(resData.url, file, onProgress);
        } catch (uploadError) {
            await this.delete(resData.id);
            return { data: null, error: uploadError };
        }

        return { data: resData, error: null };
    }

    async delete(file_id: string) {
        return await supabase.functions.invoke("files", {
            method: "DELETE",
            headers: getHeaders(),
            body: { file_id: file_id },
        });
    }

    async get(file_id: string) {
        return await supabase.functions.invoke(
            `files?id=${encodeURIComponent(file_id)}&t=${Date.now()}`,
            {
                method: "GET",
                headers: getHeaders(),
            },
        );
    }
}
