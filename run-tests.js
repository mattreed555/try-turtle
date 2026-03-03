// Run test-tpn.html in a headless browser and report results
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PORT = 8787;
const ROOT = __dirname;

// Simple static file server
const server = http.createServer((req, res) => {
  let filePath = path.join(ROOT, req.url === '/' ? 'test-tpn.html' : req.url);
  const ext = path.extname(filePath);
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
  };
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' });
    res.end(data);
  });
});

(async () => {
  server.listen(PORT);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Capture console errors
  page.on('pageerror', err => {
    console.error('PAGE ERROR:', err.message);
  });

  await page.goto(`http://localhost:${PORT}/test-tpn.html`, { waitUntil: 'networkidle' });

  // Wait for tests to complete (summary div gets populated)
  await page.waitForFunction(() => {
    const summary = document.getElementById('summary');
    return summary && summary.textContent.trim().length > 0;
  }, { timeout: 30000 });

  // Extract results
  const output = await page.evaluate(() => {
    const lines = [];
    const spans = document.getElementById('results').querySelectorAll('span');
    spans.forEach(s => lines.push({ text: s.textContent.trim(), cls: s.className }));
    const summary = document.getElementById('summary').textContent.trim();
    return { lines, summary };
  });

  // Print results
  let failCount = 0;
  for (const line of output.lines) {
    if (line.cls === 'fail') {
      console.log('\x1b[31m' + line.text + '\x1b[0m');
      failCount++;
    } else if (line.cls === 'pass') {
      console.log('\x1b[32m' + line.text + '\x1b[0m');
    } else if (line.cls === 'section') {
      console.log('\x1b[36m' + line.text + '\x1b[0m');
    }
  }

  console.log('\n' + (failCount > 0 ? '\x1b[31m' : '\x1b[32m') + output.summary + '\x1b[0m');

  await browser.close();
  server.close();

  process.exit(failCount > 0 ? 1 : 0);
})();
