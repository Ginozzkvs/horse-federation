const fs = require('fs');
const http = require('http');

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function main() {
  const out = [];
  try {
    const root = await request({ hostname: '127.0.0.1', port: 4000, path: '/', method: 'GET' });
    out.push('root:' + root.statusCode);
    out.push('rootBody:' + root.body.slice(0, 200));
  } catch (err) {
    out.push('rootError:' + err.message);
  }

  try {
    const loginBody = JSON.stringify({ email: 'admin@federation.local', password: 'AdminPass123!' });
    const login = await request({ hostname: '127.0.0.1', port: 4000, path: '/api/v1/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(loginBody) } }, loginBody);
    out.push('login:' + login.statusCode);
    out.push('loginBody:' + login.body.slice(0, 500));
    const auth = JSON.parse(login.body || '{}');
    const token = auth?.data?.token;
    if (token) {
      try {
        const horses = await request({ hostname: '127.0.0.1', port: 4000, path: '/api/v1/horses', method: 'GET', headers: { Authorization: `Bearer ${token}` } });
        out.push('horses:' + horses.statusCode);
        out.push('horsesBody:' + horses.body.slice(0, 500));
      } catch (err) {
        out.push('horsesError:' + err.message);
      }
    } else {
      out.push('noToken');
    }
  } catch (err) {
    out.push('loginError:' + err.message);
  }

  fs.writeFileSync('check_backend.txt', out.join('\n'));
}

main().catch((err) => {
  fs.writeFileSync('check_backend.txt', 'fatal:' + err.message);
  process.exit(1);
});
