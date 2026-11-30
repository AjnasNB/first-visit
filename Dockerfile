FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03
COPY index.html checklist.html planner.js planner-ui.js /usr/share/nginx/html/
COPY fonts/ /usr/share/nginx/html/fonts/
