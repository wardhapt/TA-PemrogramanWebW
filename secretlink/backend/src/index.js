import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

// Mengatur alamat frontend yang boleh mengakses backend
app.use(
  '/api/*',
  cors({
    origin: [
      'http://localhost:5173',
      'https://secretlink.pages.dev',
      'https://secretlink-4oe.pages.dev'
    ],
    allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization']
  })
)

// Mengubah teks menjadi SHA-256
async function hashText(text) {
  const data = new TextEncoder().encode(text)
  const result = await crypto.subtle.digest('SHA-256', data)

  return Array.from(new Uint8Array(result))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

// Membuat hash password menggunakan PBKDF2
async function hashPassword(password, saltHex = null) {
  let salt

  if (saltHex) {
    salt = Uint8Array.from(
      saltHex.match(/.{2}/g),
      byte => parseInt(byte, 16)
    )
  } else {
    salt = crypto.getRandomValues(new Uint8Array(16))
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )

  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    key,
    256
  )

  const hash = Array.from(new Uint8Array(derived))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')

  const saltString = Array.from(salt)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')

  return `${saltString}:${hash}`
}

// Memeriksa password
async function verifyPassword(password, savedPassword) {
  const [salt] = savedPassword.split(':')
  const newHash = await hashPassword(password, salt)

  return newHash === savedPassword
}

// Membuat token login acak
function createToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32))

  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

// Middleware untuk memeriksa login
async function requireAuth(c, next) {
  const authorization = c.req.header('Authorization') || ''

  const token = authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : ''

  if (!token) {
    return c.json({
      message: 'Silakan login terlebih dahulu.'
    }, 401)
  }

  const tokenHash = await hashText(token)

  const session = await c.env.DB.prepare(`
    SELECT users.id, users.username
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > datetime('now')
  `).bind(tokenHash).first()

  if (!session) {
    return c.json({
      message: 'Sesi tidak valid atau sudah berakhir.'
    }, 401)
  }

  c.set('user', session)
  c.set('tokenHash', tokenHash)

  await next()
}

// Endpoint utama
app.get('/', (c) => {
  return c.json({
    status: 'success',
    message: 'Backend SecretLink berhasil dijalankan!'
  })
})

// Tes koneksi database
app.get('/api/db-test', async (c) => {
  try {
    const result = await c.env.DB.prepare(`
      SELECT
        (SELECT COUNT(*) FROM users) AS totalUsers,
        (SELECT COUNT(*) FROM messages) AS totalMessages,
        (SELECT COUNT(*) FROM sessions) AS totalSessions
    `).first()

    return c.json({
      status: 'success',
      database: 'secretlink_db',
      ...result
    })
  } catch (error) {
    return c.json({
      status: 'error',
      message: error.message
    }, 500)
  }
})

// REGISTER
app.post('/api/auth/register', async (c) => {
  try {
    const body = await c.req.json()
    const username = body.username
    const password = body.password

    if (
      typeof username !== 'string' ||
      typeof password !== 'string'
    ) {
      return c.json({
        message: 'Username dan password wajib diisi.'
      }, 400)
    }

    const cleanUsername = username.trim().toLowerCase() 

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) { // memeriksa format user
      return c.json({
        message: 'Username harus 3-20 karakter, menggunakan huruf, angka, atau underscore.'
      }, 400) 
    }

    if (password.length < 8 || password.length > 128) {
      return c.json({
        message: 'Password harus terdiri dari 8-128 karakter.'
      }, 400)
    }

    const passwordHash = await hashPassword(password)

    await c.env.DB.prepare(`
      INSERT INTO users (username, password_hash)
      VALUES (?, ?)
    `).bind(cleanUsername, passwordHash).run()

    return c.json({
      status: 'success',
      message: 'Akun berhasil dibuat.'
    }, 201)

  } catch (error) {
    console.error('REGISTER ERROR:', error)

    if (error.message?.includes('UNIQUE')) {
      return c.json({
        message: 'Username sudah digunakan.'
      }, 409)
    }

    return c.json({
      message: error.message || 'Registrasi gagal.'
    }, 500)
  }
})

// LOGIN
app.post('/api/auth/login', async (c) => {
  try {
    const body = await c.req.json()
    const { username, password } = body

    if (
      typeof username !== 'string' ||
      typeof password !== 'string'
    ) {
      return c.json({
        message: 'Username dan password wajib diisi.'
      }, 400)
    }

    const cleanUsername = username.trim().toLowerCase() // mengubah usn menjadi huruf kecil

    const user = await c.env.DB.prepare(`
      SELECT id, username, password_hash
      FROM users
      WHERE username = ?
    `).bind(cleanUsername).first()
    console.log('USER DITEMUKAN:', !!user)

    if (
      !user ||
      !(await verifyPassword(password, user.password_hash))
    ) {
      return c.json({
        message: 'Username atau password salah.'
      }, 401)
    }

    const token = createToken() // membuat token login acak
    const tokenHash = await hashText(token) // membuat has dari token login
    console.log('TOKEN BERHASIL DIBUAT')

    await c.env.DB.prepare(`
      INSERT INTO sessions (user_id, token_hash, expires_at)
      VALUES (?, ?, datetime('now', '+7 days'))
    `).bind(user.id, tokenHash).run()

    return c.json({
      status: 'success',
      message: 'Login berhasil.',
      token,
      user: {
        id: user.id,
        username: user.username
      }
    })

  } catch (error) {
    console.error('LOGIN ERROR:', error)

    return c.json({
      message: 'Login gagal.'
    }, 500)
  }
})

// LOGOUT
app.post('/api/auth/logout', requireAuth, async (c) => {
  await c.env.DB.prepare(`
    DELETE FROM sessions
    WHERE token_hash = ?
  `).bind(c.get('tokenHash')).run()

  return c.json({
    status: 'success',
    message: 'Logout berhasil.'
  })
})

// MEMERIKSA AKUN YANG LOGIN
app.get('/api/auth/me', requireAuth, (c) => {
  return c.json({
    user: c.get('user')
  })
})

// MENGIRIM PESAN ANONIM
app.post('/api/messages/:username', async (c) => {
  try {
    const username = c.req.param('username')
    const body = await c.req.json()
    const content = body.content

    if (
      typeof content !== 'string' ||
      content.trim().length < 1 ||
      content.length > 1000
    ) {
      return c.json({
        message: 'Pesan harus berisi 1-1000 karakter.'
      }, 400)
    }

    const owner = await c.env.DB.prepare(`
      SELECT id
      FROM users
      WHERE username = ?
    `).bind(username.toLowerCase()).first()

    if (!owner) {
      return c.json({
        message: 'Pengguna tidak ditemukan.'
      }, 404)
    }

    await c.env.DB.prepare(`
      INSERT INTO messages (user_id, content)
      VALUES (?, ?)
    `).bind(owner.id, content.trim()).run()

    return c.json({
      status: 'success',
      message: 'Pesan anonim berhasil dikirim.'
    }, 201)

  } catch {
    return c.json({
      message: 'Pesan gagal dikirim.'
    }, 500)
  }
})

// MELIHAT INBOX
app.get('/api/messages', requireAuth, async (c) => {
  const user = c.get('user')

  const result = await c.env.DB.prepare(`
    SELECT id, content, created_at
    FROM messages
    WHERE user_id = ?
    ORDER BY created_at DESC
  `).bind(user.id).all()

  return c.json({
    messages: result.results
  })
})

// MENGHAPUS PESAN
app.delete('/api/messages/:id', requireAuth, async (c) => {
  const user = c.get('user')
  const id = Number(c.req.param('id'))

  if (!Number.isInteger(id) || id < 1) {
    return c.json({
      message: 'ID pesan tidak valid.'
    }, 400)
  }

  const result = await c.env.DB.prepare(`
    DELETE FROM messages
    WHERE id = ? AND user_id = ?
  `).bind(id, user.id).run()

  if (result.meta.changes === 0) {
    return c.json({
      message: 'Pesan tidak ditemukan.'
    }, 404)
  }

  return c.json({
    status: 'success',
    message: 'Pesan berhasil dihapus.'
  })
})

export default app
