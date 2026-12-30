#!/bin/sh
set -e
cd /var/www/html

mkdir -p /data
touch /data/database.sqlite

# Without a configured key, create one and keep it with the data.
if [ -z "$APP_KEY" ]; then
    [ -s /data/app.key ] || (umask 077 && php artisan key:generate --show --no-ansi > /data/app.key)
    APP_KEY=$(cat /data/app.key)
    export APP_KEY
fi

php artisan config:cache
php artisan route:cache
php artisan migrate --force
chown -R www-data:www-data /data storage bootstrap/cache

# Hosting platforms choose the port through $PORT.
echo "Listen ${PORT:-8080}" > /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:${PORT:-8080}>/" /etc/apache2/sites-available/000-default.conf

# Sends the daily service reminders.
su -s /bin/sh www-data -c 'php artisan schedule:work' &

exec apache2-foreground
