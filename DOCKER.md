# Running 10-3-1 Post Writer with Docker

## Start
    docker compose up --build -d
Open http://localhost:8080

## Stop / logs
    docker compose down
    docker compose logs -f

## Move to another device (offline, via flash drive)
On the source machine:
    docker compose build
    docker save -o ten-three-one.tar ten-three-one-postcraft:latest
Copy `ten-three-one.tar` and `docker-compose.yml` to the drive. On the other device:
    docker load -i ten-three-one.tar
    docker compose up -d
(`docker compose up` without `--build` uses the loaded image; no internet or Lovable needed.)

## API keys (coming in the next phase)
Keys are stored in the `app-data` Docker volume on each device. The volume is NOT part of the
project folder or the image, so transferring the app never copies your keys. On a new device you
enter them once in Settings.

## Notes
- The port is bound to 127.0.0.1 because the app has no login. Edit `docker-compose.yml` to expose it.
- `.npmrc` sets `legacy-peer-deps=true`; the dependency tree needs it for `npm ci`.
