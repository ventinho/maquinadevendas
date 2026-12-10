#!/bin/sh
# Xvfb screen -> x11vnc (container-local) -> websockify/noVNC on :6080; CDP 9222 (loopback) relayed on :9223.
export DISPLAY=:99
rm -f /tmp/.X99-lock
Xvfb :99 -screen 0 1280x900x24 -nolisten tcp &
sleep 1
x11vnc -display :99 -localhost -nopw -forever -shared -quiet -rfbport 5900 &
websockify --web /usr/share/novnc 0.0.0.0:6080 127.0.0.1:5900 &
socat TCP-LISTEN:9223,fork,reuseaddr TCP:127.0.0.1:9222 &
# Restart Chromium if the window is closed. --no-sandbox: Docker's seccomp blocks its user-namespace sandbox;
# this browser only opens Digistore24 (sales pages are fetched by the web container, not here).
while true; do
  rm -f /data/profile/SingletonLock
  chromium --no-sandbox --user-data-dir=/data/profile --remote-debugging-port=9222 --no-first-run \
    --no-default-browser-check --disable-dev-shm-usage --window-position=0,0 --window-size=1280,900 \
    --lang=en-US https://www.digistore24-app.com/
  sleep 3
done
