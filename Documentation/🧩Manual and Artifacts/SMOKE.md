# Smoke test — NMOS.Server

Is `NMOS.Server` deployed? Written by `.apk.scripts/smoke.py` from the module's own shape; what each check means is in that script's header.

← [Wiki home](../README.md)

**✅ PASS** — 3/3 checks, since 2026-11-12 00:40 EST

| Check | Target | Result | Detail |
|---|---|---|---|
| pushed | [APK.softapp.NMOS](https://github.com/LikeDotAudio/APK.softapp.NMOS.git) | ✅ | HEAD is on origin |
| app | `OS/NMOS` → `PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server/crawler.html` | ✅ | present |
| app | `OS/NMOS Bridge` → `PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server/bridge.html` | ✅ | present |

Re-run: `python3 .apk.scripts/smoke.py PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server`

<!-- smoke:sig 41e681833678 since 2026-11-12 00:40 EST -->
