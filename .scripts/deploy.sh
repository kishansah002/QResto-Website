#!/bin/bash
set -e

echo "deployment started...."

#pull the latest version of the app
git pull origin main
echo "New changes copied to server"

echo "Installing dependencies...."
npm install --yes

echo "Deployment Finished!"
