# Manual: NMOS Server pages

This manual uses Simplified Technical English.

## Purpose

There are two pages. The crawler reads every NMOS API on a host. The bridge page shows the APK NMOS Bridge from the bus to the registry. Both pages only read.

## Before you start

- Run a browser on the bench computer. The NMOS ports listen on 127.0.0.1 only.
- Start the NMOS stack (`PODS/POD.protocols/PROTOCOL.discovery.NMOS`).
- For the bridge page, the page must also reach the MQTT broker.

## Open the pages

1. Open the OS NMOS window for the crawler.
2. Open the OS NMOS Bridge window for the bridge page.

## Operate the crawler

The crawler starts one crawl when the page opens.

1. Enter the host.
2. Enter the ports, or keep the list.
3. Select "deep" if you want the IS-05 per-sender folders.
4. Set the request budget. The default is 400.
5. Press crawl.
6. Press stop to end a crawl.
7. Select Lists, Map, Test points or Testing.

CAUTION: The Testing view can start a test on the AMWA testing tool. A test sends requests to the device under test.

The page keeps the host, the ports and "deep" in your browser.

## Operate the bridge page

1. Select Bridge, Elements or Bus.
2. Keep "live" selected to read every 5 seconds.
3. Press Refresh to read at once.
4. Read "What did not arrive" for the two lists of losses.

A dash means that the page did not read the value. A dash is not zero.

## Screens

The first picture shows the crawler before a crawl. For this picture, the automatic start was off.

![Crawler before a crawl](../%F0%9F%93%B8Shots/crawler.png)

The second picture shows the Bus view with the recorded test catalogue of the repository. The view had no connection to a bridge or a broker.

![Bus view of the bridge page](../%F0%9F%93%B8Shots/bridge-bus.png)

## Troubleshooting

| Problem | Cause | Action |
|---|---|---|
| No port answered | The stack does not run, or the browser is on another computer. | Start the stack. Use the bench computer. |
| A port shows a CORS note | The port answers but blocks the browser. | Read the Test points view. |
| "ports: fallback" | DockTor does not answer `/api/os/endpoints`. | Check WEB.OsApi and DockTor. |
| The bridge did not answer | APK-NMOS-Bridge does not run on port 3218. | Check the container logs. |
| Bus unread | The shared bus helper or the broker is not reachable. | Open the page inside the OS. |
| The start command on the page fails | It names an old folder path. | Use `PODS/POD.protocols/PROTOCOL.discovery.NMOS`. |

## Limits

- The pages write nothing to the NMOS stack.
- The bridge page remembers at most 1500 topics. It says when it reached this limit.
- The start commands that the pages show use old `APK:PODS/...` paths.
