# Delivery — NMOS.Server

## Build

None — two HTML files with inline scripts.

## Test

No automated tests. Checked by hand against the running stack: the NMOS Query API (`127.0.0.1:3211/x-nmos/`)
and the vendored `mqtt.min.js` paths answered 200 on 2026-10-30. The monorepo smoke run is in
[SMOKE.md](../%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md).

## Ship

- **Repository**: `https://github.com/LikeDotAudio/APK.softapp.NMOS` — a submodule at
  `PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server`. No GitHub workflow.
- **Image**: `web-static` (`PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile`) copies `PODS/POD.THIN/Softapps`
  to `/srv/www/Softapps` (`/APK:Softapps`); Storage-Portal (`:8080`) proxies `/APK:Softapps/` to it (PLAN-3421.01).
- **Where it lands**: `http://127.0.0.1:8080/APK:Softapps/HARDWARE_AND_NETWORK/NMOS.Server/crawler.html` and
  `…/bridge.html`, framed by the OS NMOS and NMOS Bridge windows.
- **What it reads** ships elsewhere: the NMOS stack (`PODS/POD.protocols/PROTOCOL.discovery.NMOS`) and PLUGIN.NMOS.

## After an edit

`up-stack.sh WEB.Frontend-Assets`. Push and pointer bump: `.apk.scripts/deploy_all.py`.

## Not automated

- No check that `SEED_PORTS` / the bridge's port constants match the NMOS compose file.
- No check that `UNREAD` / `leafMeaning()` match the bridge's `element.rs`.
