import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * Dev-only: serve the Vercel functions in /api from `npm run dev`,
 * so you don't need `vercel dev`. Edge handlers (Request -> Response) and
 * Node handlers (req, res) are both supported.
 */
function vercelApiDev(): Plugin {
  return {
    name: 'vercel-api-dev',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        const path = req.url.split('?')[0].replace(/\/$/, '');
        try {
          const mod = await server.ssrLoadModule(`${path}.ts`);
          const handler = mod.default;
          if (mod.config?.runtime === 'edge') {
            const chunks: Buffer[] = [];
            for await (const c of req) chunks.push(c as Buffer);
            const body = chunks.length ? Buffer.concat(chunks) : undefined;
            const request = new Request(`http://localhost${req.url}`, {
              method: req.method,
              headers: req.headers as Record<string, string>,
              body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
            });
            const response: Response = await handler(request);
            res.statusCode = response.status;
            response.headers.forEach((v, k) => res.setHeader(k, v));
            res.end(Buffer.from(await response.arrayBuffer()));
          } else {
            const chunks: Buffer[] = [];
            for await (const c of req) chunks.push(c as Buffer);
            const raw = Buffer.concat(chunks);
            const r = req as IncomingMessage & { body?: unknown };
            const isJson = (req.headers['content-type'] || '').includes('application/json');
            r.body = mod.config?.api?.bodyParser === false ? raw : isJson && raw.length ? JSON.parse(raw.toString()) : raw;
            const vres = Object.assign(res, {
              status(code: number) { res.statusCode = code; return vres; },
              json(data: unknown) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return vres; },
              send(data: unknown) { res.end(typeof data === 'string' ? data : JSON.stringify(data)); return vres; },
            });
            await handler(r, vres);
          }
        } catch (e) {
          console.error('[api dev]', path, e);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: e instanceof Error ? e.message : 'API error' }));
        }
      });
    },
  }
}

export default defineConfig(({ mode }) => {
  // Make server-side env vars (OPENAI_API_KEY etc.) from .env.local available to /api in dev.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return { plugins: [react(), vercelApiDev()] }
})
