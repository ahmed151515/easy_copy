// import { AwsClient } from "npm:aws4fetch";
// import { DeleteObjectsCommand, S3Client } from "npm:@aws-sdk/client-s3";
// export const storageClient = new S3Client({
//     endPoint: Deno.env.get("S3_ENDPOINT"),
//     region: Deno.env.get("S3_REGION"),
//     bucket: Deno.env.get("S3_BUCKET"),
//     accessKey: Deno.env.get("S3_ACCESS_KEY_ID"),
//     secretKey: Deno.env.get("S3_SECRET_ACCESS_KEY"),
//     useSSL: true
// });
import { createClient } from "jsr:@supabase/supabase-js";

class StorageClient {
    // private baseUrl: string;
    // private bucketUrl: string;
    private bucket: string;
    private client;

    constructor() {
        // this.baseUrl = Deno.env.get("S3_ENDPOINT");
        this.bucket = Deno.env.get("S3_BUCKET");
        // this.client = new S3Client({
        //     endpoint: Deno.env.get("S3_ENDPOINT"),
        //     region: Deno.env.get("S3_REGION"),
        //     credentials: {
        //         accessKeyId: Deno.env.get("S3_ACCESS_KEY_ID")!,
        //         secretAccessKey: Deno.env.get("S3_SECRET_ACCESS_KEY")!,
        //     },
        // });
        this.client = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
        );
        // this.bucketUrl = this.baseUrl + "/" + this.bucket;
    }

    async removeFiles(paths: string[]): Promise<{
        error?: string;
    }> {
        if (paths.length < 1) {
            return { error: "No paths provided" };
        }
        const { error } = await this.client.storage
            .from(this.bucket)
            .remove(paths);
        if (error) {
            return { error: error.message };
        }
        return {};
    }
    async getDownloadPresignedUrl(
        path: string,
        expire: Date,
        fileName?: string,
    ): Promise<{ error?: string; url?: string }> {
        const expireInSec = this.dateToSeconds(expire);
        if (expireInSec < 0) {
            return { error: "Expire date is in the past" };
        }
        const { data, error } = await this.client.storage
            .from(this.bucket)
            .createSignedUrl(path, expireInSec, {
                download: fileName,
            });
        if (error) {
            return { error: error.message };
        }
        return { url: data.signedUrl };
    }

    // Note: contentLength are accepted for interface stability with
    // future S3-compatible providers, but Supabase Storage doesn't support
    async getUploadPresignedUrl(
        path: string,
        contentLength?: number,
    ): Promise<
        { error?: string; url?: string; token?: string }
    > {
        const { data, error } = await this.client.storage
            .from(this.bucket)
            .createSignedUploadUrl(path);
        if (error) {
            return { error: error.message };
        }
        return { url: data.signedUrl, token: data.token };
    }

    private dateToSeconds(date: Date) {
        const now = new Date();

        const diff = date.getTime() - now.getTime();
        return Math.floor(diff / 1000);
    }
}

export const storageClient = new StorageClient();
