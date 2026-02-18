const { createServer } = require('http');
const next = require('next');
const { parse } = require('url');

const dev = false;
const port = process.env.PORT || 3000;

const app = next({ dev, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  require('http').createServer(async (req, res) => {
    try {
      const parsedUrl = require('url').parse(req.url, true);
      
      if (parsedUrl.pathname && parsedUrl.pathname.startsWith('/_next/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('Internal server error');
    }
  }).listen(port, () => {
    console.log(`> Ready on http://0.0.0.0:${port}`);
  });
});
