import "@supabase/functions-js/edge-runtime.d.ts";
import { ListObjectsV2Command, S3Client } from "npm:@aws-sdk/client-s3";

Deno.serve(async () => {
  try {
    const client = new S3Client({
      endpoint: Deno.env.get("S3_ENDPOINT"),
      region: Deno.env.get("S3_REGION") ?? "auto",
      credentials: {
        accessKeyId: Deno.env.get("S3_ACCESS_KEY_ID")!,
        secretAccessKey: Deno.env.get("S3_SECRET_ACCESS_KEY")!,
      },
    });

    const result = await client.send(
      new ListObjectsV2Command({ Bucket: Deno.env.get("S3_BUCKET") }),
    );

    return Response.json({
      ok: true,
      keys: result.Contents?.map((c) => c.Key) ?? [],
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      },
      { status: 500 },
    );
  }
});
