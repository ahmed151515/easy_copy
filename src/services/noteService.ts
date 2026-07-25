import { supabase } from "../db/supabase";
import { getHeaders } from "./get_headers";

export class NoteService {
    async post(title: string, text: string) {
        return await supabase.functions.invoke("notes", {
            method: "POST",
            headers: getHeaders(),
            body: { title: title, text: text },
        });
    }
    async patch(note_id: string, title: string, text: string) {
        return await supabase.functions.invoke("notes", {
            method: "PATCH",
            headers: getHeaders(),
            body: { note_id: note_id, title: title, text: text },
        });
    }
    async delete(note_id: string) {
        return await supabase.functions.invoke("notes", {
            method: "DELETE",
            headers: getHeaders(),
            body: { note_id: note_id },
        });
    }
    async get(note_id: string) {
        return await supabase.functions.invoke(`notes?id=${encodeURIComponent(note_id)}&t=${Date.now()}`, {
            method: "GET",
            headers: getHeaders(),
        });
    }
}
