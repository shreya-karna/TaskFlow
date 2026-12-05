export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('tf_token');
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed.');
  return data;
}

export async function downloadTasksCsv() {
  const token = localStorage.getItem('tf_token');
  const res = await fetch('/api/tasks/export/csv', {
    headers: token ? { Authorization: 'Bearer ' + token } : {},
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || 'Could not export tasks.');
  }

  const file = await res.blob();
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'taskflow-tasks.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
