/**
 * Enquiries API (Netlify Forms)
 * GET /api/enquiries -> returns submissions for a Netlify form (default: "contact")
 *
 * Requires an access token set in env:
 * - NETLIFY_ACCESS_TOKEN (Personal Access Token or OAuth token)
 *
 * Optional env:
 * - NETLIFY_FORM_NAME (default: "contact")
 * - NETLIFY_SITE_ID (Netlify provides this in the build env for your site)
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

async function netlifyFetch(path, token) {
  const res = await fetch(`https://api.netlify.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) {}
  if (!res.ok) {
    const msg = (data && (data.message || data.error)) || text || `Netlify API error (${res.status})`;
    const err = new Error(msg);
    err.statusCode = res.status;
    throw err;
  }
  return data;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return json(405, { error: 'Method not allowed' });
  }

  const token = process.env.NETLIFY_ACCESS_TOKEN;
  const siteId = process.env.NETLIFY_SITE_ID || process.env.SITE_ID;
  const formName = process.env.NETLIFY_FORM_NAME || 'contact';

  if (!token) {
    return json(500, { error: 'Missing NETLIFY_ACCESS_TOKEN env var' });
  }
  if (!siteId) {
    return json(500, { error: 'Missing NETLIFY_SITE_ID env var' });
  }

  try {
    // Find the form id by name (Netlify uses the form "name" attribute)
    const forms = await netlifyFetch(`/api/v1/sites/${siteId}/forms`, token);
    const form = Array.isArray(forms) ? forms.find(f => f && f.name === formName) : null;
    if (!form) {
      return json(404, { error: `Netlify form "${formName}" not found on this site` });
    }

    // Fetch submissions (latest first)
    // Note: Netlify API supports pagination; keep it simple for dashboard use.
    const submissions = await netlifyFetch(`/api/v1/forms/${form.id}/submissions`, token);

    // Map to the shape expected by admin.html
    const mapped = (Array.isArray(submissions) ? submissions : []).map((s) => {
      const d = (s && s.data) || {};
      return {
        _id: s.id,
        created_at: s.created_at,
        // The admin table expects these keys
        name: d['full-name'] || d.name || d.fullName || '',
        email: d.email || '',
        phone: d.phone || '',
        moving_from: d.movingFrom || d['moving-from'] || '',
        moving_to: d.movingTo || d['moving-to'] || '',
        message: d.message || '',
        raw: s,
      };
    });

    return json(200, mapped);
  } catch (error) {
    const status = error.statusCode || 500;
    return json(status, { error: error.message || 'Failed to load submissions' });
  }
};
