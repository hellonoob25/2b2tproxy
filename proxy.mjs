import net from 'node:net';

const UPSTREAM_HOST = '2b2t.org';
const UPSTREAM_PORT = 25565;
const UPSTREAM_CONNECT_TIMEOUT_MS = 10_000;
const LISTEN_HOST = '0.0.0.0';
const LISTEN_PORT = Number(process.env.PORT ?? 25565);

export function createProxy({
  upstreamHost = UPSTREAM_HOST,
  upstreamPort = UPSTREAM_PORT,
  listenHost = LISTEN_HOST,
  listenPort = LISTEN_PORT
} = {}) {
  const server = net.createServer((client) => {
    client.setNoDelay(true);

    const upstream = net.createConnection({
      host: upstreamHost,
      port: upstreamPort
    });
    upstream.setNoDelay(true);
    const connectTimeout = setTimeout(() => {
      upstream.destroy(new Error('Connection to 2b2t timed out'));
    }, UPSTREAM_CONNECT_TIMEOUT_MS);
    upstream.once('connect', () => clearTimeout(connectTimeout));
    upstream.once('close', () => clearTimeout(connectTimeout));

    client.on('error', (error) => {
      console.error(`Client connection error: ${error.message || error.code || 'unknown error'}`);
      upstream.destroy();
    });
    upstream.on('error', (error) => {
      console.error(`2b2t connection error: ${error.message || error.code || 'unknown error'}`);
      client.destroy();
    });

    client.pipe(upstream);
    upstream.pipe(client);
  });

  server.on('error', (error) => {
    console.error(`Proxy server error: ${error.message}`);
  });

  server.listen(listenPort, listenHost, () => {
    const address = server.address();
    console.log(`2b2t proxy listening on ${address.address}:${address.port}`);
  });

  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createProxy();
}
