const BASE_URL = '/api/employees';

async function handleResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.validationErrors = data?.validationErrors || {};
    throw error;
  }

  return data;
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export async function fetchEmployeesPaged(params = {}) {
  const query = buildQuery(params);
  const response = await fetch(`${BASE_URL}/paged${query}`);
  return handleResponse(response);
}

export async function fetchAllEmployees(params = {}) {
  const query = buildQuery(params);
  const response = await fetch(`${BASE_URL}${query}`);
  return handleResponse(response);
}

export async function fetchEmployeeStats() {
  const response = await fetch(`${BASE_URL}/stats`);
  return handleResponse(response);
}

export async function fetchDepartments() {
  const response = await fetch(`${BASE_URL}/departments`);
  return handleResponse(response);
}

export async function createEmployee(payload) {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function updateEmployee(id, payload) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function updateEmployeeStatus(id, status) {
  const response = await fetch(`${BASE_URL}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
}

export async function deleteEmployee(id) {
  const response = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}
