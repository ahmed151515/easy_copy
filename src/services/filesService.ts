import { supabase } from "../db/supabase";
import { getHeaders } from "./get_headers";

export class FileService {
    async post(file: File) {
        const formdata = new FormData();

        formdata.append("file", file);

        return await supabase.functions.invoke("files", {
            method: "POST",
            headers: getHeaders(),
            body: formdata,
        });
    }

    async delete(file_id: string) {
        return await supabase.functions.invoke("files", {
            method: "DELETE",
            headers: getHeaders(),
            body: { file_id: file_id },
        });
    }

    async get(file_id: string) {
        return await supabase.functions.invoke(`files?id=${encodeURIComponent(file_id)}&t=${Date.now()}`, {
            method: "GET",
            headers: getHeaders(),
        });
    }
}
