# Bouwt de Angular-frontend en de Laravel-API tot één container.
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npx ng build

FROM composer:2 AS vendor
WORKDIR /app
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --ignore-platform-reqs
COPY backend/ ./
RUN composer dump-autoload --no-dev --optimize --no-scripts

FROM php:8.4-apache
RUN a2enmod rewrite \
    && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && sed -i 's#/var/www/html#/var/www/html/public#' /etc/apache2/sites-available/000-default.conf \
    && printf 'ServerName localhost\nServerTokens Prod\n<Directory /var/www/html/public>\n  AllowOverride All\n  Options -Indexes\n</Directory>\n' > /etc/apache2/conf-enabled/beurtje.conf
COPY --from=vendor /app /var/www/html
COPY --from=frontend /app/dist/frontend/browser /var/www/html/public
COPY docker/start.sh /usr/local/bin/start-beurtje

ENV APP_NAME=Beurtje APP_ENV=production APP_DEBUG=false APP_LOCALE=nl \
    LOG_CHANNEL=stderr LOG_LEVEL=debug \
    DB_CONNECTION=sqlite DB_DATABASE=/data/database.sqlite \
    CACHE_STORE=file SESSION_DRIVER=array QUEUE_CONNECTION=sync \
    PORT=8080
# Alles wat bewaard moet blijven staat in /data.
VOLUME /data
EXPOSE 8080
CMD ["sh", "/usr/local/bin/start-beurtje"]
