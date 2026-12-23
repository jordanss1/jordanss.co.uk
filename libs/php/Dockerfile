FROM php:8.3.38-fpm

RUN groupadd -g 101 php-fpm \
    && useradd --no-log-init -u 101 -g 101 php-fpm \
    && chown php-fpm:php-fpm -R /var/www/html

COPY php.ini /usr/local/etc/php/

WORKDIR /var/www/html

COPY --chown=php-fpm mailer.php error_handle.php ./
COPY --chown=php-fpm assets/PHPMailer-7.5.0/src/Exception.php assets/PHPMailer-7.5.0/src/PHPMailer.php assets/PHPMailer-7.5.0/src/SMTP.php /var/www/html/assets/PHPMailer-7.5.0/src/

USER php-fpm
