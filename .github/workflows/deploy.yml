#!/bin/bash

set -e

echo "===== Starting Deployment ====="

cd /var/www/QResto-Website

echo "Pulling latest code..."
git pull origin main

echo "Installing backend dependencies..."
cd backend
npm install

echo "Restarting PM2..."
pm2 restart qresto-website-backend

echo "===== Deployment Successful ====="