# Deploy On a VPS

This repo has two deploy targets:

- `api/`: the cobalt API, served by Node on port `9000`
- `web/`: a static SvelteKit frontend that builds into `web/build`

The cleanest VPS setup is:

- `example.com` -> static frontend
- `api.example.com` -> cobalt API
- `nginx` -> TLS, domain routing, static file serving, reverse proxy
- `docker compose` -> API container

Replace `example.com` and `api.example.com` below with your real domain names.

## 1. Point your domain to the VPS

Create DNS records for:

- `example.com` -> your VPS public IP
- `api.example.com` -> your VPS public IP

Wait until both names resolve before requesting TLS certificates.

## 2. Prepare the server

Ubuntu example:

```bash
sudo apt update
sudo apt install -y git nginx docker.io docker-compose-plugin certbot python3-certbot-nginx
sudo systemctl enable --now docker nginx
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
sudo corepack enable
```

Clone the repo somewhere persistent:

```bash
sudo mkdir -p /opt
cd /opt
sudo git clone https://github.com/imputnet/cobalt.git
sudo chown -R $USER:$USER /opt/cobalt
cd /opt/cobalt
```

Note: the frontend build reads `.git` metadata, so build from a real git checkout instead of copying only partial source files.

## 3. Run the API with Docker Compose

Create `/opt/cobalt/docker-compose.yml`:

```yaml
services:
  cobalt-api:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: cobalt-api
    restart: unless-stopped
    init: true
    ports:
      - "127.0.0.1:9000:9000"
    environment:
      API_URL: "https://api.example.com/"
      CORS_WILDCARD: "0"
      CORS_URL: "https://example.com"
```

Important:

- `API_URL` is required and should include the trailing slash.
- Binding `127.0.0.1:9000:9000` keeps the API private behind nginx.
- `CORS_WILDCARD=0` and `CORS_URL=https://example.com` restrict browser access to your frontend domain.

Optional API settings you may want later:

- `COOKIE_PATH=/cookies.json` if you plan to mount cookies
- `TURNSTILE_SITEKEY`, `TURNSTILE_SECRET`, `JWT_SECRET` for bot protection
- `API_KEY_URL` and `API_AUTH_REQUIRED=1` for API keys

Start the API:

```bash
cd /opt/cobalt
docker compose up -d --build
```

## 4. Build the frontend

Install workspace dependencies and build the static site:

```bash
cd /opt/cobalt
pnpm install --frozen-lockfile
WEB_DEFAULT_API="https://api.example.com/" \
WEB_HOST="example.com" \
pnpm --filter @imput/cobalt-web build
```

Then copy the built frontend into nginx's web root:

```bash
sudo mkdir -p /var/www/cobalt
sudo rsync -a --delete /opt/cobalt/web/build/ /var/www/cobalt/
```

Important frontend notes:

- `WEB_DEFAULT_API` is required at build time.
- `WEB_HOST` is recommended for metadata and sitemap generation.
- The frontend is static, so no Node process is needed after build finishes.

## 5. Configure nginx

Create `/etc/nginx/sites-available/cobalt`:

```nginx
server {
    server_name example.com;

    root /var/www/cobalt;
    index index.html;

    add_header Cross-Origin-Opener-Policy same-origin always;
    add_header Cross-Origin-Embedder-Policy require-corp always;

    location / {
        try_files $uri $uri/ =404;
    }
}

server {
    server_name api.example.com;

    client_max_body_size 50m;

    location / {
        proxy_pass http://127.0.0.1:9000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable it:

```bash
sudo ln -s /etc/nginx/sites-available/cobalt /etc/nginx/sites-enabled/cobalt
sudo nginx -t
sudo systemctl reload nginx
```

The two custom headers are important for the frontend and should be sent on all frontend responses.

## 6. Enable HTTPS

Once DNS is live and nginx is serving both hostnames:

```bash
sudo certbot --nginx -d example.com -d api.example.com
```

Choose the redirect-to-HTTPS option when prompted.

## 7. Update the frontend after changes

When you pull new frontend changes, rebuild and sync the static files again:

```bash
cd /opt/cobalt
git pull
pnpm install --frozen-lockfile
WEB_DEFAULT_API="https://api.example.com/" \
WEB_HOST="example.com" \
pnpm --filter @imput/cobalt-web build
sudo rsync -a --delete /opt/cobalt/web/build/ /var/www/cobalt/
```

If the API changed too:

```bash
cd /opt/cobalt
docker compose up -d --build
```

## 8. Verify the deployment

Check these after deployment:

```bash
docker compose ps
curl -I https://example.com
curl -I https://api.example.com
```

You should confirm:

- the frontend loads at `https://example.com`
- the API responds at `https://api.example.com`
- frontend requests go to `https://api.example.com/`
- the frontend responses include:
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Embedder-Policy: require-corp`

## 9. Useful production notes

- If you expose the API publicly, add Turnstile or API key protection.
- `redis` is only needed if you run more than one API instance.
- If you need service cookies, mount `cookies.json` into the API container and set `COOKIE_PATH`.
- The frontend license and branding have restrictions; review `web/README.md` before deploying a modified branded version.

## 10. Recommended final layout

- Repo checkout: `/opt/cobalt`
- Frontend files served by nginx: `/var/www/cobalt`
- Public site: `https://example.com`
- Public API: `https://api.example.com`
- Internal API upstream: `127.0.0.1:9000`

This keeps the frontend simple, the API isolated, and TLS/domain management in one place.
