#!/bin/bash
# Startup command for Azure App Service: bash /home/site/wwwroot/azure-startup.sh
cp /home/site/wwwroot/azure-nginx.conf /etc/nginx/sites-available/default
service nginx reload

cd /home/site/wwwroot
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
