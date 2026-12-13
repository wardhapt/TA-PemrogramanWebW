import { Hono } from 'hono'

const app = new Hono()

// Halaman untuk mengecek apakah backend berjalan
app.get('/', (c) => {
  return c.json({
    message: 'Backend SecretLink berhasil dijalankan!'
  })
})

// Mengecek koneksi database D1
app.get('/api/db-test', async (c) => {
  try {
    const result = await c.env.DB
      .prepare('SELECT COUNT(*) AS total FROM users')
      .first()

    return c.json({
      status: 'success',
      message: 'Database D1 berhasil terhubung!',
      totalUsers: result.total
    })
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'Koneksi database gagal.',
      detail: error.message
    }, 500)
  }
})

export default app
