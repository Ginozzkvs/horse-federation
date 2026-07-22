#!/usr/bin/env bash
set -euo pipefail

sudo apt update
sudo apt install -y ca-certificates curl gnupg build-essential nginx git ufw

curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

sudo mkdir -p /var/www/horse-federation /var/log/horse-federation
sudo chown -R "$USER:$USER" /var/www/horse-federation /var/log/horse-federation

sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

echo "Ubuntu server prerequisites installed."
echo "Next: clone the repository into /var/www/horse-federation, copy .env files, run npm install, build the frontend/backend, and start PM2."
