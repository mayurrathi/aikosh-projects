// proxy-server.js
// Lightweight CORS proxy for Sarvam AI TTS API
// Run: node proxy-server.js
// Listens on http://localhost:3001

const http = require('http');
const https = require('https');

const PORT = 3001;
const SARVAM_API_URL = 'https://api.sarvam.ai/text-to-speech/convert';

const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/api/tts') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const payload = JSON.parse(body);
                const apiKey = payload.apiKey;
                delete payload.apiKey; // Don't forward the key in the body

                const postData = JSON.stringify(payload);

                const options = {
                    hostname: 'api.sarvam.ai',
                    path: '/text-to-speech/convert',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Content-Length': Buffer.byteLength(postData),
                        'api-subscription-key': apiKey
                    }
                };

                const proxyReq = https.request(options, (proxyRes) => {
                    let responseData = '';
                    proxyRes.on('data', chunk => { responseData += chunk; });
                    proxyRes.on('end', () => {
                        res.writeHead(proxyRes.statusCode, { 'Content-Type': 'application/json' });
                        res.end(responseData);
                    });
                });

                proxyReq.on('error', (err) => {
                    console.error('Proxy request error:', err.message);
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Proxy request failed', detail: err.message }));
                });

                proxyReq.write(postData);
                proxyReq.end();

            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid request body' }));
            }
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found. Use POST /api/tts' }));
    }
});

server.listen(PORT, () => {
    console.log(`🔊 Sarvam AI TTS Proxy running on http://localhost:${PORT}`);
    console.log(`   POST /api/tts → forwards to ${SARVAM_API_URL}`);
});
