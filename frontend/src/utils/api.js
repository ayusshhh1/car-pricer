import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// ── Predict ────────────────────────────────────────────────────────────────
export const predictPrice = (payload) =>
  api.post("/predict", payload).then((r) => r.data);

// ── EDA summary ───────────────────────────────────────────────────────────
export const fetchEDASummary = (datasetPath = null) =>
  api.post("/eda/summary", datasetPath ? { dataset_path: datasetPath } : {})
     .then((r) => r.data);

// ── Model metrics ─────────────────────────────────────────────────────────
export const fetchMetrics = () =>
  api.get("/model/metrics").then((r) => r.data);

// ── Preprocess (debug) ────────────────────────────────────────────────────
export const preprocessFeatures = (payload) =>
  api.post("/preprocess", payload).then((r) => r.data);

// ── Health ────────────────────────────────────────────────────────────────
export const checkHealth = () =>
  api.get("/health").then((r) => r.data);

export default api;
