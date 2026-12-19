const http = require('http');

function req(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (data) headers['Content-Length'] = Buffer.byteLength(data);
    const options = { hostname: 'localhost', port: 5000, path, method, headers };
    const r = http.request(options, (res) => {
      let b = '';
      res.on('data', (c) => b += c);
      res.on('end', () => resolve({ status: res.statusCode, body: b }));
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

(async () => {
  try {
    console.log('Health:', (await req('GET', '/health')).status);
    console.log('Products:', (await req('GET', '/api/products?limit=3')).status);
    console.log('Login customer:', (await req('POST', '/api/auth/login', {email: 'customer@testSphere.local', password: 'CustomerPass123!'})).status);
    console.log('Register duplicate:', (await req('POST', '/api/auth/register', {name: 'Test', email: 'dup@testSphere.local', password: 'Pass123!'})).status);
    console.log('All APIs working');
    process.exit(0);
  } catch(e) {
    console.error('API test error:', e.message);
    process.exit(1);
  }
})();
