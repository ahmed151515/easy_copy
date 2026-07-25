/**
 * Utility function to display the global error modal dialog rendered in Layout.astro
 */
export function showError(message: string): void {
  const dialog = document.getElementById("error-dialog") as
    | HTMLDialogElement
    | null;
  const descEl = document.getElementById("dialog-desc-id");

  if (dialog && descEl) {
    descEl.textContent = message;
    if (!dialog.open) {
      dialog.showModal();
    }
  } else {
    // Fallback if dialog element isn't present in DOM
    alert(message);
  }
}

/**
 * Asynchronously extracts a human-readable error message from Supabase Edge Function errors (FunctionsHttpError)
 */
export async function parseEdgeError(error: any): Promise<string> {
  if (!error) return "An unexpected error occurred.";

  let userMessage = "An unexpected error occurred.";
  let status: number | undefined;
  let rawBody: any;

  // Extract structured body from Supabase SDK FunctionsHttpError
  if (error.context && typeof error.context.json === "function") {
    try {
      rawBody = await error.context.json();
      status = error.context.status;

      if (rawBody?.error) {
        userMessage = rawBody.error;
      } else if (rawBody?.message) {
        userMessage = `Auth error: ${rawBody.message} (${
          rawBody.code ?? "unknown"
        })`;
      }
    } catch (e) {
      // body was not JSON
    }
  } else if (typeof error === "string") {
    userMessage = error;
  } else if (error?.message) {
    if (error.message === "Edge Function returned a non-2xx status code") {
      userMessage =
        "Session invalid or expired. Please join or create a session again.";
    } else {
      userMessage = error.message;
    }
  }

  // Dev-only: structured console output for easy debugging
  console.group(
    "%c[EasyCopy] Edge Error",
    "color: #ff6b6b; font-weight: bold;",
  );
  console.log("status  :", status ?? "unknown");
  console.log("message :", userMessage);
  if (rawBody) console.log("body    :", rawBody);
  console.log("raw err :", error);
  console.groupEnd();

  return userMessage;
}
