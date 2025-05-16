#!/bin/bash
set -e

echo "Deployment started...."

# Load NVM
export NVM_DIR="$HOME/.nvm"
source $NVM_DIR/nvm.sh
export PATH=$PATH:$NVM_DIR/versions/node/v22.15.0/bin

# Pull the latest version of the app
git pull origin main
echo "New changes copied to server"

# Change to the correct directory (Update as per your structure)
cd /var/www/QResto-Website/backend

echo "Installing dependencies...."
npm install --yes

echo "Deployment Finished!"
