# Deployment Workflow — Self-hosted PC

## Prerequisites
- PC Windows với Docker Desktop installed
- Kết nối mạng GoTRUST
- Git repository đã clone về `D:\Private`

## Dev Mode (local)

```bash
# 1. Start database
cd apps/travel
docker compose up -d postgres

# 2. Migrate & seed
cd backend
cp ../.env.example .env  # Sửa giá trị trong .env
npm install
npm run db:migrate
npm run db:seed

# 3. Start backend
npm run dev

# 4. Start frontend (terminal khác)
cd ../frontend
npm install
npm run dev
```

## Production Deploy (PC server)

```bash
# 1. Clone & config
git clone <repo-url> D:\Private
cd D:\Private\apps\travel
copy .env.example .env
# Sửa .env: đặt mật khẩu mạnh, JWT_SECRET, CORS_ORIGIN

# 2. Build & Run
docker compose up -d --build

# 3. Verify
curl http://localhost/api/health
# Browser: http://localhost
```

## Portainer (optional)

```bash
# Cài Portainer để quản lý containers qua web UI
docker volume create portainer_data
docker run -d -p 9443:9443 --name portainer --restart=always \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v portainer_data:/data \
  portainer/portainer-ce:latest
```

## Update

```bash
cd D:\Private
git pull
cd apps\travel
docker compose up -d --build
```
