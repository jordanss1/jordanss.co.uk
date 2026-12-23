FROM php:8.3.38-fpm

RUN groupadd -g 101 php-fpm \
    && useradd --no-log-init -u 101 -g 101 php-fpm \
    && chown php-fpm:php-fpm -R /var/www/html

COPY php.ini /usr/local/etc/php/

WORKDIR /var/www/html

COPY --chown=php-fpm . /var/www/html/

USER php-fpm
