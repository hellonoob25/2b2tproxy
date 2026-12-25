# 2b2tproxy

A small TCP relay for connecting a Minecraft client to 2b2t (`2b2t.org:25565`).
It forwards traffic only to that server; it is not a general-purpose proxy.

## Run locally or in Codespaces

```sh
npm start
```

The relay listens on `0.0.0.0:25565`. In Codespaces, forward port `25565` from
the **Ports** tab. When using VS Code desktop, connect a Minecraft client on
your computer to the forwarded local address (usually `127.0.0.1:25565`).
Codespaces' public `*.app.github.dev` addresses are HTTP(S) forwarding
endpoints, not general-purpose public TCP endpoints, so making this port
public does not by itself make it reachable as a Minecraft server. A client
outside your computer needs a separate TCP-capable tunnel or host.

To run the forwarding test:

```sh
npm test
```

## Latency and availability

A proxy does not inherently reduce latency: it adds a network hop. It can help
only if the Codespace has a better route to 2b2t than the player's connection.
Compare in-game latency with and without the relay. Codespaces are development
environments, not persistent game-proxy hosting; they can stop, and forwarded
ports or addresses can change.
The Codespace also needs outbound TCP access to `2b2t.org:25565`. In this
environment that connection timed out, so the relay can start and accept local
connections but cannot currently complete an end-to-end connection to 2b2t.

Only make the forwarded port public if you understand that anyone who can reach
it can use this relay to connect to 2b2t through your Codespace. Follow
GitHub's Codespaces terms and 2b2t's rules.

已被棄用。
停止維護
