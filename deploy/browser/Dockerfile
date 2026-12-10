# Chromium with a persistent profile for the Digistore24 agent (no API lists the marketplace).
# The admin logs in once through noVNC (/admin/browser/, behind the admin session in Caddy);
# the web container drives the same browser over CDP on the internal network.
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      chromium xvfb x11vnc novnc python3-websockify socat fonts-liberation ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && useradd -m -u 1000 browser && mkdir -p /data && chown browser /data
COPY --chmod=755 entrypoint.sh /entrypoint.sh
USER browser
VOLUME /data
EXPOSE 6080 9223
ENTRYPOINT ["/entrypoint.sh"]
