/**
 * Simple admin auth for the static dashboard.
 * POST /api/auth
 *
 * Configure via env:
 * - ADMIN_USERNAME
 * - ADMIN_PASSWORD
 */

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' });
  }

  // Built-in credentials (per project requirement)
  // You can still override via env vars if desired.
  const adminUser = process.env.ADMIN_USERNAME || 'Admin';
  const adminPass = process.env.ADMIN_PASSWORD || '123';

  let payload = null;
  try { payload = JSON.parse(event.body || '{}'); } catch (_) {}
  const username = payload?.username;
  const password = payload?.password;

  if (username === adminUser && password === adminPass) {
    return json(200, { success: true, message: 'Login successful' });
  }

  return json(401, { error: 'Invalid credentials' });
};
