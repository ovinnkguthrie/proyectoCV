FROM php:8.2-apache

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public

RUN apt-get update && apt-get install -y --no-install-recommends git unzip libzip-dev libsqlite3-dev pkg-config \
    && docker-php-ext-install pdo pdo_sqlite zip \
    && a2enmod rewrite \
    && sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf \
    && printf '<Directory ${APACHE_DOCUMENT_ROOT}>\n    AllowOverride All\n    DirectoryIndex index.html index.php\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/laravel.conf \
    && a2enconf laravel \
    && curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html
COPY . .
COPY docker/entrypoint.sh /usr/local/bin/entrypoint
COPY docker/uploads.ini /usr/local/etc/php/conf.d/uploads.ini
RUN mkdir -p bootstrap/cache storage/app/public storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs database /var/lib/cv \
    && composer install --no-interaction --prefer-dist --optimize-autoloader \
    && mkdir -p storage/app/public storage/framework/{cache,sessions,views} storage/logs bootstrap/cache database /var/lib/cv \
    && touch database/database.sqlite /var/lib/cv/database.sqlite \
    && chown -R www-data:www-data storage bootstrap/cache database /var/lib/cv \
    && chmod -R ug+rwX storage bootstrap/cache database \
    && chmod +x /usr/local/bin/entrypoint

ENTRYPOINT ["/usr/local/bin/entrypoint"]

EXPOSE 80
