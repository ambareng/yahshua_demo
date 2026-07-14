const BASE_URL = 'http://localhost:8000';

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      detail = typeof body === 'string' ? body : JSON.stringify(body);
    } catch {
      // response had no JSON body; keep the status message
    }
    throw new Error(detail);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const getTasks = () => request('/tasks/');

export const createTask = (task) =>
  request('/tasks/', { method: 'POST', body: JSON.stringify(task) });

export const updateTask = (id, task) =>
  request(`/tasks/${id}/`, { method: 'PUT', body: JSON.stringify(task) });

export const toggleTask = (id) =>
  request(`/tasks/${id}/`, { method: 'PATCH' });

export const deleteTask = (id) =>
  request(`/tasks/${id}/`, { method: 'DELETE' });
