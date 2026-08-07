# Implementation Plan: Frontend Adaptation to Updated Edge Functions

## Overview & Scope
The `POST /files` edge function (`supabase/functions/files/index.ts`) was updated:
- Accepts JSON `{ name, size }` (was multipart FormData).
- Enforces per-file ≤ 50 MB and per-session total ≤ 100 MB (was 3 files, 5 MB each).
- Creates the DB record, returns `{ id, name, size, url, token, path }` where `url` is a
  RELATIVE presigned upload URL from `createSignedUploadUrl`, `token` the upload token,
  and `path` the object path inside the storage bucket.
- `GET` (returns `{ fileUrl }`) and `DELETE` (returns 204) contracts unchanged.

**Rules:**
- NEVER edit Supabase Edge Functions.
- Only frontend: `src/services/filesService.ts`, `src/views/SessionDataView.vue`, tests.

## Required Changes

### 1. `src/services/filesService.ts` — rewrite `FileService.post(file: File)`

2-step presigned upload flow:
1. `const res = await supabase.functions.invoke("files", { method: "POST", headers: getHeaders(), body: { name: file.name, size: file.size } })`
2. If `res.error` → return `{ data: null, error: res.error }`.
3. `resData = res.data` → `{ id, name, size, url, token, path }`.
4. Binary upload — XHR (chosen over SDK `uploadToSignedUrl`: storage-js 2.110.2 exposes no
   upload progress; XHR `xhr.upload.onprogress` is the only browser mechanism):
   `PUT` to the absolute signed URL `resData.url` (already includes `?token=...`; verified:
   `createSignedUploadUrl` returns `signedUrl` as an absolute URL with token embedded),
   headers `{ "Content-Type": file.type || "application/octet-stream" }`, body = file.
   Accept an optional `onProgress(percent)` callback, forwarded from `xhr.upload.onprogress`
   (`lengthComputable`), updated 0→100 during transfer.
5. If `up.error` → rollback DB record: `await this.delete(resData.id)`; return `{ data: null, error: up.error }`.
6. Success → return `{ data: resData, error: null }`.

Keep `get(file_id)` and `delete(file_id)` unchanged.

### 2. `src/views/SessionDataView.vue` — align UI limits with backend

- Add computed `totalFilesSize` = sum of `currentFiles[].size`.
- In `uploadFile()`:
  - Remove `currentFiles.value.length >= 3` guard.
  - Replace `file.size > 5 * 1024 * 1024` with `> 50 * 1024 * 1024`; message "File exceeds the 50MB limit."
  - Add total guard: `totalFilesSize + file.size > 100 * 1024 * 1024` → "Session file storage limit (100MB) exceeded."
- Capacity pill (~line 81): `{{ currentFiles.length }} / 3 (Max 5MB each)` → `{{ formatBytes(totalFilesSize) }} / 100 MB (Max 50MB each)`.
- Upload button `:disabled` (~line 83): `totalFilesSize >= 100 * 1024 * 1024 || isUploadingFile`.
- Upload progress: `uploadProgress` ref (0-100), passed as `onProgress` into `fileService.post(file, cb)`;
  render a progress bar in the files pane while `isUploadingFile` (reset to 0 in `finally`).

### 3. `src/__tests__/filesService.test.ts` (new)

- `vi.mock("../db/supabase")`: stub `supabase.functions.invoke` and `supabase.storage.from(bucket).uploadToSignedUrl`.
- Cases:
  1. Success: invoke returns `{ id, name, size, url, token, path }`, upload returns `{ data, error: null }` → expect `{ data: resData, error: null }`, uploadToSignedUrl called with `path` from response and bucket parsed from `url`.
  2. Edge failure: invoke returns error → expect `{ data: null, error }`, upload never called.
  3. Upload failure: invoke ok, upload returns error → expect `delete` called with `id`, `{ data: null, error }` returned.

## Verification
1. `npm test` — all tests pass.
2. `npm run build` — vue-tsc typecheck + build clean.
3. Manual: create session → upload file >5MB (e.g. 20MB) → download → delete; verify limit messages.

## Out of Scope
- Edge function changes (forbidden).
- Notes/sessions flows (unchanged).
