/* API client for the FastAPI backend.
 * Change API_BASE_URL if your backend runs somewhere else. */
const API_BASE_URL = "http://localhost:8000";

async function request(path, options) {
  let res;
  try {
    res = await fetch(API_BASE_URL + path, options);
  } catch (err) {
    throw new Error("Cannot reach the API at " + API_BASE_URL + ". Is the backend running?");
  }
  if (!res.ok) {
    let detail = "Request failed (" + res.status + ")";
    try {
      const body = await res.json();
      if (typeof body.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body.detail)) {
        // FastAPI validation errors
        detail = body.detail
          .map(function (d) { return d.loc.slice(1).join(".") + ": " + d.msg; })
          .join("; ");
      }
    } catch (e) { /* keep default message */ }
    throw new Error(detail);
  }
  return res.json();
}

function fetchModelInfo() {
  return request("/model-info");
}

function predictReturn(order) {
  return request("/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order)
  });
}
