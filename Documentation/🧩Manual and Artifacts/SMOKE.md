# Smoke test — NMOS.Server

Is `NMOS.Server` deployed? Written by `.apk.scripts/smoke.py` from the module's own shape; what each check means is in that script's header.

← [Wiki home](../README.md)

**✅ PASS** — 2/2 checks, since 2026-10-30 12:51 EDT

| Check | Target | Result | Detail |
|---|---|---|---|
| pushed | [APK.softapp.NMOS](https://github.com/LikeDotAudio/APK.softapp.NMOS.git) | ✅ | HEAD is on origin |
| web | [index.html](https://apk.audio/APK%3ASoftapps/HARDWARE_AND_NETWORK/NMOS.Server/index.html) | ✅ | HTTP 200 |

Re-run: `python3 .apk.scripts/smoke.py PODS/POD.THIN/Softapps/HARDWARE_AND_NETWORK/NMOS.Server`

<!-- smoke:sig 6d68f56c9537 since 2026-10-30 12:51 EDT -->
