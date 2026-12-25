import assert from 'node:assert/strict';
import net from 'node:net';
import test from 'node:test';
import { createProxy } from '../proxy.mjs';

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      server.removeListener('error', reject);
      resolve(server.address().port);
    });
  });
}
test('relays client data to the upstream and returns its response', async (t) => {
  const upstream = net.createServer((socket) => socket.pipe(socket));
  const upstreamPort = await listen(upstream);
  const proxy = createProxy({
    upstreamHost: '127.0.0.1',
    upstreamPort,
    listenHost: '127.0.0.1',
    listenPort: 0
  });

  await new Promise((resolve) => proxy.once('listening', resolve));
  t.after(() => {
    proxy.close();
    upstream.close();
  });

  const client = net.createConnection({
    host: '127.0.0.1',
    port: proxy.address().port
  });
  t.after(() => client.destroy());

  await new Promise((resolve, reject) => {
    client.once('connect', resolve);
    client.once('error', reject);
  });

  const response = new Promise((resolve, reject) => {
    const chunks = [];
    client.on('data', (chunk) => {
      chunks.push(chunk);
      if (Buffer.concat(chunks).length >= 5) {
        resolve(Buffer.concat(chunks));
      }
    });
    client.once('error', reject);
  });

  client.write('hello');
  assert.equal((await response).toString(), 'hello');
});
