#!/bin/bash
set -e

echo "Deployment started...."

# Pull the latest version of the app
git pull origin main
echo "New changes copied to server"

cd /var/www/QResto-Website/backend
echo "Installing dependencies...."
/root/.nvm/versions/node/v22.15.0/bin/npm install --yes

echo "Deployment Finished!"
