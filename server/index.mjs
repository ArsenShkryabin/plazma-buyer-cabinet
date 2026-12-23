import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = resolve(process.cwd());
const DIST_DIR = join(ROOT_DIR, 'dist');
const STORAGE_DIR = join(ROOT_DIR, 'server', 'storage');
const STATE_FILE = join(STORAGE_DIR, 'runtime-state.json');
const ORDER_JSON_FILE = join(ROOT_DIR, 'src', 'data', 'order.raw.json');
const INVOICE_PDF_FILE = join(ROOT_DIR, 'public', 'materials', 'invoice-demo.pdf');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function ensureStorage() {
  if (!existsSync(STORAGE_DIR)) {
    mkdirSync(STORAGE_DIR, { recursive: true });
  }
  if (!existsSync(STATE_FILE)) {
    const initial = {
      orders: {
        '853933': {
          paymentReport: null,
          messages: [
            {
              id: 'welcome-1',
              createdAt: '14.04.2026, 14:15',
              author: 'system',
              itemRef: 10,
              text: 'По вашей заявке №853933 сопоставлены 9 из 10 позиций и выпущен предварительный счёт DEMO-853933 на 131 786,00 ₽. По строке #10 (Тройник DN160/110 45°, 4 шт.) ожидаем подтверждение срока и цены с завода.',
            },
          ],
        },
      },
    };
    writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readRuntimeState() {
  ensureStorage();
  return JSON.parse(readFileSync(STATE_FILE, 'utf-8'));
}

function writeRuntimeState(state) {
  ensureStorage();
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        rejectBody(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolveBody({});
      try {
        resolveBody(JSON.parse(raw));
      } catch (err) {
        rejectBody(err);
      }
    });
    req.on('error', rejectBody);
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // 1. Healthcheck
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', service: 'buyer-cabinet-api' });
  }

  // 2. Получение исходных данных заявки №853933
  if (req.method === 'GET' && pathname === '/api/orders/853933') {
    const rawOrder = JSON.parse(readFileSync(ORDER_JSON_FILE, 'utf-8'));
    const runtime = readRuntimeState().orders['853933'] || {
      paymentReport: null,
      messages: [],
    };
    return sendJson(res, 200, { ...rawOrder, runtime });
  }

  // 3. Получение runtime-состояния (переписка и отметка об оплате)
  if (req.method === 'GET' && pathname === '/api/orders/853933/runtime') {
    const state = readRuntimeState();
    const orderState = state.orders['853933'] || {
      paymentReport: null,
      messages: [],
    };
    return sendJson(res, 200, orderState);
  }

  // 4. Регистрация или сброс уведомления об оплате (платёжное поручение)
  if (pathname === '/api/orders/853933/payment-report') {
    const state = readRuntimeState();
    state.orders['853933'] = state.orders['853933'] || {
      paymentReport: null,
      messages: [],
    };

    if (req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        if (!body.paymentOrderNumber) {
          return sendJson(res, 400, { error: 'paymentOrderNumber is required' });
        }
        state.orders['853933'].paymentReport = {
          reportedAt: body.reportedAt || new Date().toISOString(),
          paymentOrderNumber: String(body.paymentOrderNumber).slice(0, 64),
          comment: body.comment ? String(body.comment).slice(0, 500) : '',
        };
        writeRuntimeState(state);
        return sendJson(res, 200, { ok: true, paymentReport: state.orders['853933'].paymentReport });
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
    }

    if (req.method === 'DELETE') {
      state.orders['853933'].paymentReport = null;
      writeRuntimeState(state);
      return sendJson(res, 200, { ok: true, paymentReport: null });
    }
  }

  // 5. Обновление сообщений по заявке
  if (req.method === 'PUT' && pathname === '/api/orders/853933/messages') {
    try {
      const body = await readJsonBody(req);
      if (!Array.isArray(body.messages)) {
        return sendJson(res, 400, { error: 'messages array is required' });
      }
      const state = readRuntimeState();
      state.orders['853933'] = state.orders['853933'] || {
        paymentReport: null,
        messages: [],
      };
      state.orders['853933'].messages = body.messages.slice(0, 100);
      writeRuntimeState(state);
      return sendJson(res, 200, { ok: true, count: state.orders['853933'].messages.length });
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON body' });
    }
  }

  // 6. Скачивание PDF-счёта через API
  if (req.method === 'GET' && pathname === '/api/orders/853933/invoice.pdf') {
    if (!existsSync(INVOICE_PDF_FILE)) {
      return sendJson(res, 404, { error: 'Invoice PDF not found' });
    }
    const stat = statSync(INVOICE_PDF_FILE);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Length': stat.size,
      'Content-Disposition': 'attachment; filename="invoice-demo.pdf"',
    });
    return createReadStream(INVOICE_PDF_FILE).pipe(res);
  }

  if (pathname.startsWith('/api/')) {
    return sendJson(res, 404, { error: 'API endpoint not found' });
  }

  // 7. Отдача фронтенд-бандла dist/ (если собран)
  if (existsSync(DIST_DIR)) {
    const safeRel = normalize(pathname === '/' ? 'index.html' : pathname.slice(1)).replace(
      /^(\.\.(\/|\\|$))+/,
      ''
    );
    let filePath = join(DIST_DIR, safeRel);
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      filePath = join(DIST_DIR, 'index.html');
    }
    const ext = extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    return createReadStream(filePath).pipe(res);
  }

  sendJson(res, 200, {
    message: 'Buyer Cabinet API is running. Run "npm run build" to serve frontend or use Vite dev server.',
  });
});

server.listen(PORT, () => {
  console.log(`[buyer-cabinet] Fullstack server listening on http://localhost:${PORT}`);
});
