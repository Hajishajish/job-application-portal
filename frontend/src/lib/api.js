const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const { responseType, headers, ...requestOptions } = options;
  const requestHeaders = new Headers(headers || {});
  const token = localStorage.getItem("jobfinderToken");

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const isFormData = requestOptions.body instanceof FormData;
  if (requestOptions.body && !isFormData && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers: requestHeaders
    });
  } catch {
    throw new Error("Unable to reach the backend. Check that the server is running.");
  }

  let data;
  try {
    if (response.status === 204) {
      data = null;
    } else if (responseType === "blob") {
      data = await response.blob();
    } else {
      data = await response.json();
    }
  } catch {
    throw new Error("The server returned an unreadable response.");
  }

  if (!response.ok) {
    if (responseType === "blob") {
      const errorMessage = data.type.includes("json")
        ? JSON.parse(await data.text()).message
        : "";
      throw new Error(errorMessage || `Request failed (${response.status})`);
    }
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}
