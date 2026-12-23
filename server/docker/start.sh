#!/bin/bash
# Runs each time the API container starts: create or update the tables, then start the web server.
set -e
php artisan package:discover --ansi
php artisan config:cache
php artisan route:cache
for i in $(seq 1 30); do
    if php artisan migrate --force; then break; fi
    if [ "$i" = 30 ]; then echo "Could not reach the database"; exit 1; fi
    echo "Database not ready yet, trying again in 5 seconds ($i/30)"; sleep 5
done
chown -R www-data:www-data storage bootstrap/cache
exec apache2-foreground
