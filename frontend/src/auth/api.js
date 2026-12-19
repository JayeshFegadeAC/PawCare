export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers,
      credentials: "same-origin",
    });
  } catch {
    throw new Error(
      "Cannot reach the PawCare API. Start the backend with `cd backend; npm run dev` and configure `backend/.env`.",
    );
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      throw new Error(
        "The PawCare API is not running. Start the backend with `cd backend; npm run dev` and configure `backend/.env`.",
      );
    }
    throw new Error(`The API returned an unexpected response (${response.status}).`);
  }

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "The request could not be completed.");
  }
  return result;
}
