export function jsonError(error: string, status: number): Response {
  return Response.json(
    { error },
    { status },
  );
}

export function jsonSuccess<T>(data: T, status: number = 200): Response {
  return Response.json(
    data,
    { status },
  );
}
