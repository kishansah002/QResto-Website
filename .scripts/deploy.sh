#!/bin/bash
set -e

echo "Deployment started...."

# Ensure NVM path is set
export PATH=$PATH:/root/.nvm/versions/node/v22.15.0/bin

# Pull the latest version of the app
git pull origin main
echo "New changes copied to server"

echo "Installing dependencies...."
npm install --yes

echo "Deployment Finished!"
