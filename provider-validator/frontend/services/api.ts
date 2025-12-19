const API_BASE = "http://localhost:8000";

export const healthCheck = async () => {
  const res = await fetch(`${API_BASE}/`);
  return res.json();
};

export const uploadProviders = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error("Upload failed");
  }

  return res.json();
};

export const triggerValidation = async (batchId: string) => {
  const res = await fetch(`${API_BASE}/validate/${batchId}`, {
    method: "POST",
  });

  return res.json();
};

export const getStats = async () => {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
};

export const getProviders = async (status?: string) => {
  const query = status ? `?status=${status}` : "";
  const res = await fetch(`${API_BASE}/providers${query}`);
  if (!res.ok) throw new Error("Failed to fetch providers");
  return res.json();
};

export const api = {
  healthCheck,
  uploadProviders,
  triggerValidation,
  getStats,
  getProviders
};
