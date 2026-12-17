export const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8081";

async function parseResponse(response) {
  const contentType = response.headers?.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson
    ? await response.json()
    : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && data.message) ||
      (typeof data === "string" && data) ||
      `HTTP ${response.status}: ${response.statusText}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The URL path to issue the GET request.
 * @returns {Promise<any>}  A Promise resolving to the parsed JSON response.
 */
async function fetchModel(url) {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return parseResponse(response);
}

/**
 * postModel - Send a JSON POST request to the web server.
 *
 * @param {string} url      The URL path to issue the POST request.
 * @param {object} body     The JSON payload to send.
 * @returns {Promise<any>}  A Promise resolving to the parsed JSON response.
 */
export async function postModel(url, body = {}) {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  return parseResponse(response);
}

/**
 * postFormData - Send a multipart/form-data POST request to the web server.
 *
 * @param {string} url         The URL path to issue the POST request.
 * @param {FormData} formData  The multipart FormData payload.
 * @returns {Promise<any>}     A Promise resolving to the parsed JSON response.
 */
export async function postFormData(url, formData) {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  return parseResponse(response);
}

export default fetchModel;
