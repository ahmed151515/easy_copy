import { describe, it, expect, beforeEach, vi } from "vitest";

const { invokeMock } = vi.hoisted(() => ({
    invokeMock: vi.fn(),
}));

vi.mock("../db/supabase", () => ({
    supabase: {
        functions: {
            invoke: (...args: unknown[]) => invokeMock(...args),
        },
    },
}));

import { FileService } from "../services/filesService";

class MockXHR {
    static instances: MockXHR[] = [];

    upload: { onprogress: ((e: any) => void) | null } = { onprogress: null };
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    onabort: (() => void) | null = null;
    status = 200;
    method = "";
    url = "";

    constructor() {
        MockXHR.instances.push(this);
    }

    open(method: string, url: string) {
        this.method = method;
        this.url = url;
    }

    setRequestHeader() {}

    send() {}

    simulateProgress(loaded: number, total: number) {
        this.upload.onprogress?.({ lengthComputable: true, loaded, total });
    }

    resolve() {
        this.status = 200;
        this.onload?.();
    }

    fail(status = 500) {
        this.status = status;
        this.onload?.();
    }
}

describe("FileService", () => {
    let service: FileService;

    beforeEach(() => {
        vi.clearAllMocks();
        vi.stubGlobal("XMLHttpRequest", MockXHR);
        sessionStorage.clear();
        MockXHR.instances.length = 0;
        service = new FileService();
    });

    it("creates the file record then uploads via the signed URL with progress", async () => {
        const file = new File(["hello"], "test.txt", { type: "text/plain" });
        const resData = {
            id: "file-1",
            name: "test.txt",
            size: 5,
            url: "https://x.supabase.co/storage/v1/object/upload/sign/files/file-1.txt?token=tok-123",
            token: "tok-123",
            path: "file-1.txt",
        };

        invokeMock.mockResolvedValueOnce({ data: resData, error: null });

        const progressSpy = vi.fn();
        const promise = service.post(file, progressSpy);

        await vi.waitFor(() => expect(MockXHR.instances.length).toBe(1));

        const xhr = MockXHR.instances[0];
        expect(xhr.method).toBe("PUT");
        expect(xhr.url).toBe(resData.url);

        xhr.simulateProgress(50, 100);
        expect(progressSpy).toHaveBeenCalledWith(50);

        xhr.resolve();

        const result = await promise;
        expect(result.error).toBeNull();
        expect(result.data).toEqual(resData);
        expect(invokeMock).toHaveBeenCalledWith(
            "files",
            expect.objectContaining({
                method: "POST",
                body: { name: "test.txt", size: 5 },
            }),
        );
    });

    it("returns the edge function error without uploading", async () => {
        invokeMock.mockResolvedValueOnce({
            data: null,
            error: new Error("File must be less than 50 MB."),
        });

        const result = await service.post(
            new File(["a"], "big.txt"),
        );

        expect(result.data).toBeNull();
        expect(result.error?.message).toBe("File must be less than 50 MB.");
        expect(MockXHR.instances.length).toBe(0);
    });

    it("rolls back the file record when the binary upload fails", async () => {
        invokeMock
            .mockResolvedValueOnce({
                data: {
                    id: "file-1",
                    name: "x.txt",
                    size: 1,
                    url: "https://x.supabase.co/storage/v1/object/upload/sign/files/file-1.txt?token=tok-123",
                    token: "tok-123",
                    path: "file-1.txt",
                },
                error: null,
            })
            .mockResolvedValueOnce({ data: null, error: null });

        const promise = service.post(new File(["a"], "x.txt"));

        await vi.waitFor(() => expect(MockXHR.instances.length).toBe(1));

        MockXHR.instances[0].fail(500);

        const result = await promise;
        expect(result.data).toBeNull();
        expect(result.error?.message).toContain("status 500");
        expect(invokeMock).toHaveBeenCalledWith(
            "files",
            expect.objectContaining({
                method: "DELETE",
                body: { file_id: "file-1" },
            }),
        );
    });
});
