export default async function handler(req, res) {
  const { code, state } = req.query;
  const cookies = parseCookies(req.headers.cookie || '');
  const expectedState = cookies.oauth_state;

  if (!code || !state) {
    return res.status(400).send('Missing code or state');
  }

  if (state !== expectedState) {
    return res.status(400).send('State mismatch — possible CSRF attempt');
  }

  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.OAUTH_CLIENT_ID,
        client_secret: process.env.OAUTH_CLIENT_SECRET,
        code,
      }),
    });

    const data = await tokenResponse.json();

    if (data.error) {
      return res.status(400).send(`GitHub error: ${data.error_description || data.error}`);
    }

    const token = data.access_token;
    if (!token) {
      return res.status(400).send('No access token returned from GitHub');
    }

    const message = `authorization:github:success:${JSON.stringify({ token, provider: 'github' })}`;

    res.setHeader('Content-Type', 'text/html');
    res.send(`<!DOCTYPE html>
<html>
<head><title>Authorizing...</title></head>
<body style="background:#000;color:#C8102E;font-family:monospace;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <p>Authorizing... you can close this window.</p>
  <script>
    (function() {
      function receiveMessage(e) {
        window.opener.postMessage(${JSON.stringify(message)}, e.origin);
        window.removeEventListener('message', receiveMessage);
      }
      window.addEventListener('message', receiveMessage, false);
      window.opener.postMessage('authorizing:github', '*');
    })();
  </script>
</body>
</html>`);
  } catch (err) {
    res.status(500).send(`OAuth error: ${err.message}`);
  }
}

function parseCookies(cookieHeader) {
  const cookies = {};
  cookieHeader.split(';').forEach(cookie => {
    const [name, ...rest] = cookie.split('=');
    if (name) cookies[name.trim()] = rest.join('=').trim();
  });
  return cookies;
}
