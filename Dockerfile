FROM nginxinc/nginx-unprivileged:1.30.6

WORKDIR /usr/share/nginx/html

COPY --chown=nginx:nginx index.html favicon.ico robots.txt sitemap.xml ./
COPY --chown=nginx:nginx html ./html
COPY --chown=nginx:nginx assets ./assets
COPY --chown=nginx:nginx libs/css ./libs/css
COPY --chown=nginx:nginx libs/js ./libs/js
COPY --chown=nginx:nginx ./conf.d/ /etc/nginx/conf.d/

USER nginx
