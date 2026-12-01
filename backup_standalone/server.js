/**
 * Server Sederhana Node.js (Tanpa dependencies tambahan)
 * Untuk menjalankan aplikasi kampus Web Semantik & Notifikasi WA
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
    let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    
    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found');
            return;
        }

        let ext = path.extname(filePath);
        let contentType = 'text/html; charset=utf-8';
        if (ext === '.js') contentType = 'text/javascript';
        if (ext === '.json') contentType = 'application/json';
        if (ext === '.css') contentType = 'text/css';

        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
    });
});

server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  Aplikasi Kampus Web Semantik & Notifikasi WA Aktif`);
    console.log(`  Buka di browser: http://localhost:${PORT}`);
    console.log(`====================================================`);
});
