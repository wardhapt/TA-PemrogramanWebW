const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://secretlink-backend.wardhaputri10.workers.dev'

function getToken() {
  return sessionStorage.getItem('secretlink_token')
}

async function request(path, options = {}) {
  const token = getToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...options.headers
    }
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan.')
  }

  return data
}

// REGISTER
export function register(username, password) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  })
}

// LOGIN
export async function login(username, password) {
  const data = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  })

  sessionStorage.setItem(
    'secretlink_token',
    data.token
  )

  return data
}

// LOGOUT
export async function logout() {
  try {
    await request('/api/auth/logout', {
      method: 'POST'
    })
  } finally {
    sessionStorage.removeItem('secretlink_token')
  }
}

// MEMERIKSA LOGIN
export function getMe() {
  return request('/api/auth/me')
}

// KIRIM PESAN
export function sendMessage(username, content) {
  return request(
    `/api/messages/${encodeURIComponent(username)}`,
    {
      method: 'POST',
      body: JSON.stringify({ content })
    }
  )
}

// MENGAMBIL INBOX
export function getMessages() {
  return request('/api/messages')
}

// MENGHAPUS PESAN
export function deleteMessage(id) {
  return request(`/api/messages/${id}`, {
    method: 'DELETE'
  })
}
