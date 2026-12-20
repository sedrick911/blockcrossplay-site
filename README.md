# BlockCrossplay — public server site

A static landing/info page for a free Minecraft server that supports Java and Bedrock crossplay
(via GeyserMC + Floodgate). It is meant to be hosted free on GitHub Pages.

This repository contains **only the website**. It is not the server, and hosting this site does
not start the Minecraft server.

## Files

- `index.html` — landing page: connect instructions (Java vs Bedrock), features, plugins,
  honest free-hosting limits, FAQ.
- `assets/style.css`, `assets/app.js`, `assets/favicon.svg` — styling, tabs/copy buttons,
  last-verified status display.
- `status.json` — a **snapshot** of a server probe, refreshed manually. The page shows it as
  "last verified" and says it is not a live check. GitHub Pages has no backend, so the site
  cannot poll the server by itself.

## Before sharing the link

1. Replace the placeholder address in `assets/app.js`:
   `const SERVER_IP = "<your server IP or domain>";`
   Put your server's real public IP or domain here (no `http://`, no port).
2. Replace the same placeholder in `index.html` with that address (two places, in the
   Java and Bedrock instructions).
3. Make sure the server itself is actually hosted somewhere players can reach (see below), and
   that the whitelist has been updated with players' usernames. The page is informational; it
   does not grant access.

## Publish on GitHub Pages (free)

1. Create a GitHub repo (for example `blockcrossplay-site`), public.
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "Add public server site"
   git branch -M main
   git remote add origin https://github.com/<your-user>/blockcrossplay-site.git
   git push -u origin main
   ```
3. In the repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch →
   Branch: `main` / `(root)` → Save**.
4. If you create the repo from the command line instead, `gh` must be authenticated first
   (`gh auth login` — you do this yourself; this project does not collect tokens).
4. Wait a minute, then open `https://<your-user>.github.io/blockcrossplay-site/`.

(If you prefer the site at the root of a user/org repo, name the repo `<your-user>.github.io`.)

## Honest notes

- Free hosting (including GitHub Pages) is free, but it is **not** the Minecraft server. GitHub
  Pages only serves this static page. The Minecraft server needs a host that can run Java and
  accept Bedrock traffic on UDP 19132 (and Geyser's signaling).
- Free tiers often have CPU/RAM/storage caps, may idle-shutdown or restart, may restrict
  ports/bandwidth, and usually offer no uptime guarantee. "24/7" is only as reliable as the
  hosting plan. See the "Free hosting — and its limits" section of the site.
- The server is whitelisted. Visitors must be added by an admin before they can join.
- `status.json` becomes stale as soon as the server stops or changes. Refresh it by re-probing
  the server and committing a new file; the page will label it with the timestamp.

## Refreshing status.json

Probe the server from the machine running it (Java TCP 25565 and Bedrock UDP/NetherNet 19132),
then write a new `status.json` like:

```json
{
  "checked_at": "2026-12-20T00:00:00Z",
  "java_port": 25565,
  "bedrock_port": 19132,
  "java_tcp_open": true,
  "bedrock_udp_open": true,
  "players_online": 0,
  "max_players": 20,
  "version": "Paper 1.21.11",
  "motd": "Java + Bedrock crossplay | free 24/7 server | survival & creative"
}
```

Note: `mcstatus` ≥ 1.x returns `players: null` for Bedrock status responses (the Bedrock
player list isn't exposed in that query), so the snapshot may show `"players": null` — that
means "player count unavailable", not "offline". The `ok`/`*_open` flags are the reliable liveness
signal.

Commit and push the updated file; the site picks it up on reload (the page fetches it with a
cache-buster).

## Server-side tooling

The actual server and its management panel/backups live in the parent directory
(`../server_manager.py`), outside this static site. This repo intentionally excludes the server
software, worlds, and backups.