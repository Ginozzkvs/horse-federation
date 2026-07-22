# Ubuntu/AWS deployment notes

## 1. Server preparation

Run the setup script on the Ubuntu server:

```bash
chmod +x deploy/ubuntu-setup.sh
./deploy/ubuntu-setup.sh
```

## 2. App deployment

```bash
sudo mkdir -p /var/www/horse-federation
sudo git clone <repo-url> /var/www/horse-federation
cd /var/www/horse-federation
cp backend/.env.example backend/.env
cp frontend/.env.production.example frontend/.env

cd backend && npm install && npm run build
cd ../frontend && npm install && npm run build

cd /var/www/horse-federation
pm2 start ecosystem.config.cjs
pm2 save
```

## 3. Nginx

```bash
sudo ln -s /var/www/horse-federation/deploy/nginx/horse-federation.conf /etc/nginx/sites-available/horse-federation.conf
sudo ln -s /etc/nginx/sites-available/horse-federation.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 4. TLS (recommended)

Use Certbot to enable HTTPS:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 5. Production considerations

- Set a strong JWT secret and MySQL connection string in the backend environment file.
- Ensure the MySQL database exists and Prisma migrations are applied.
- Persist uploads by mounting a volume or using object storage for production.
