
async function json(data, status = 200) {
  return Response.json(data, { status });
}

async function hashPassword(password) {
  const encoded = new TextEncoder().encode(password);

  const hash = await crypto.subtle.digest(
    "SHA-256",
    encoded
  );

  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getToken(request) {
  return request.headers.get("Authorization")
    ?.replace("Bearer ", "");
}

async function getUser(request, env) {
  const token = getToken(request);

  if (!token) return null;

  return await env.DB.prepare(`
    SELECT users.id, users.username
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > CURRENT_TIMESTAMP
  `).bind(await hashPassword(token)).first();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization"
        }
      });
    }

    try {
      // REGISTER
      if (path === "/api/register" && method === "POST") {
        const { username, password } = await request.json();

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username || "")) {
          return json({ error: "Username 3-20 karakter." }, 400);
        }

        if (!password || password.length < 12) {
          return json({ error: "Password minimal 12 karakter." }, 400);
        }

        const passwordHash = await hashPassword(password);

        try {
          await env.DB.prepare(`
            INSERT INTO users (username, password_hash)
            VALUES (?, ?)
          `).bind(username.toLowerCase(), passwordHash).run();

          return json({ message: "Registrasi berhasil." }, 201);
        } catch {
          return json({ error: "Username sudah digunakan." }, 409);
        }
      }

      // LOGIN
      if (path === "/api/login" && method === "POST") {
        const { username, password } = await request.json();

        const user = await env.DB.prepare(`
          SELECT * FROM users WHERE username = ?
        `).bind((username || "").toLowerCase()).first();

        const passwordHash = await hashPassword(password || "");

        if (!user || user.password_hash !== passwordHash) {
          return json({ error: "Username atau password salah." }, 401);
        }

        const token = crypto.randomUUID() + crypto.randomUUID();
        const tokenHash = await hashPassword(token);

        await env.DB.prepare(`
          INSERT INTO sessions (user_id, token_hash, expires_at)
          VALUES (?, ?, datetime('now', '+7 days'))
        `).bind(user.id, tokenHash).run();

        return json({
          message: "Login berhasil.",
          token,
          username: user.username
        });
      }

      // GET PUBLIC PROFILE
      if (path.startsWith("/api/profile/") && method === "GET") {
        const username = path.split("/").pop();

        const user = await env.DB.prepare(`
          SELECT username FROM users
          WHERE username = ? AND is_accepting = 1
        `).bind(username.toLowerCase()).first();

        if (!user) {
          return json({ error: "Link tidak ditemukan atau sedang ditutup." }, 404);
        }

        return json(user);
      }

      // SEND ANONYMOUS MESSAGE
      if (path.startsWith("/api/message/") && method === "POST") {
        const username = path.split("/").pop();
        const { content } = await request.json();

        if (typeof content !== "string" ||
            content.trim().length < 1 ||
            content.trim().length > 1000) {
          return json({ error: "Pesan harus 1-1000 karakter." }, 400);
        }

        const user = await env.DB.prepare(`
          SELECT id FROM users
          WHERE username = ? AND is_accepting = 1
        `).bind(username.toLowerCase()).first();

        if (!user) {
          return json({ error: "Penerima tidak tersedia." }, 404);
        }

        await env.DB.prepare(`
          INSERT INTO messages (user_id, content)
          VALUES (?, ?)
        `).bind(user.id, content.trim()).run();

        return json({ message: "Pesan berhasil dikirim!" }, 201);
      }

      // AUTHENTICATED ROUTES
      const user = await getUser(request, env);

      if (!user) {
        return json({ error: "Silakan login kembali." }, 401);
      }

      // GET DASHBOARD MESSAGES
      if (path === "/api/messages" && method === "GET") {
        const result = await env.DB.prepare(`
          SELECT id, content, reply, created_at
          FROM messages
          WHERE user_id = ?
          ORDER BY created_at DESC
        `).bind(user.id).all();

        return json(result.results);
      }

      // DELETE MESSAGE
      if (path.startsWith("/api/messages/") && method === "DELETE") {
        const id = Number(path.split("/").pop());

        if (!Number.isInteger(id) || id <= 0) {
          return json({ error: "ID tidak valid." }, 400);
        }

        const result = await env.DB.prepare(`
          DELETE FROM messages
          WHERE id = ? AND user_id = ?
        `).bind(id, user.id).run();

        return json({
          message: result.meta.changes
            ? "Pesan berhasil dihapus."
            : "Pesan tidak ditemukan."
        });
      }

      // REPLY MESSAGE
      if (path.startsWith("/api/messages/") &&
          path.endsWith("/reply") && method === "PATCH") {
        const parts = path.split("/");
        const id = Number(parts[3]);
        const { reply } = await request.json();

        if (!Number.isInteger(id) || id <= 0 ||
            typeof reply !== "string" ||
            reply.trim().length < 1 ||
            reply.trim().length > 1000) {
          return json({ error: "Balasan tidak valid." }, 400);
        }

        const result = await env.DB.prepare(`
          UPDATE messages
          SET reply = ?
          WHERE id = ? AND user_id = ?
        `).bind(reply.trim(), id, user.id).run();

        return json({
          message: result.meta.changes
            ? "Balasan berhasil disimpan."
            : "Pesan tidak ditemukan."
        });
      }

      // UPDATE PRIVACY
      if (path === "/api/privacy" && method === "PATCH") {
        const { accepting } = await request.json();

        if (typeof accepting !== "boolean") {
          return json({ error: "Status tidak valid." }, 400);
        }

        await env.DB.prepare(`
          UPDATE users SET is_accepting = ?
          WHERE id = ?
        `).bind(accepting ? 1 : 0, user.id).run();

        return json({ message: "Pengaturan berhasil diubah." });
      }

      // LOGOUT
      if (path === "/api/logout" && method === "POST") {
        const token = getToken(request);

        await env.DB.prepare(`
          DELETE FROM sessions WHERE token_hash = ?
        `).bind(await hashPassword(token)).run();

        return json({ message: "Logout berhasil." });
      }

      return json({ error: "API tidak ditemukan." }, 404);

    } catch (error) {
      console.error(error);
      return json({ error: "Terjadi kesalahan pada server." }, 500);
    }
  }
};
