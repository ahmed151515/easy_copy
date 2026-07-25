import { FileService } from "./filesService";
import { NoteService } from "./noteService";
import { SessionService } from "./sessionService";

export const sessionService = new SessionService();
export const noteService = new NoteService();
export const fileService = new FileService();
