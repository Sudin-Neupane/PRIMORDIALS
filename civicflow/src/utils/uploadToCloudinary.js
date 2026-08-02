export async function uploadToCloudinary(file, { baseUrl = '/api/upload-image' } = {}) {
  if (!file) return null;
  const form = new FormData();
  form.append('image', file);
  const res = await fetch(baseUrl, { method: 'POST', body: form });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Upload failed: ${res.status} ${txt}`);
  }
  return res.json(); // expected { url, public_id } or similar
}