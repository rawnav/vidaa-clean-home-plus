# Clean Home Plus for TV browsers

[Open Clean Home Plus](https://rawnav.github.io/vidaa-clean-home-plus/) in the television’s browser. The web edition is a favourites screen you can use without changing firmware, creating an account or installing anything on a computer.

## Pin it to the TV

1. On the TV, open **Browser** or **Internet** and enter **https://rawnav.github.io/vidaa-clean-home-plus/**.
2. With the page open, choose **Add to Home** in the browser menu if offered. Otherwise add a bookmark.
3. Open the new shortcut. Use the arrow keys to move and **OK** to open a site. Use the browser’s Back action to return from a site.

Browsers that offer **Install app** can also use that option. Where service workers and storage are supported, the shortcut grid and clock can reopen offline after the first online visit. External websites still need a connection.

Menu names, support for keyboard events and the ability to pin a webpage vary by model, region and firmware. Some remotes act as a mouse. If arrows are intercepted, use the browser pointer. To remove the web edition, delete the shortcut or bookmark. Clear this site's browser data only if you want to erase saved layouts.

## Make it yours

| Goal | Action |
| --- | --- |
| Give family members a simpler screen | Select **Home** in the upper left, then **Family**. It starts with three shortcuts and larger tiles. |
| Add your own link | Select **+**, choose **Website address**, and enter a name and HTTPS address. |
| Move or remove a shortcut | Hold **OK** or open **Control Centre → Manage shortcuts**. Pick the tile and choose its new position or remove it. |
| Reduce effects | Open **Control Centre → Appearance → Lite mode**. This uses a plain background and disables animations. |
| Change the appearance | Choose a wallpaper, 4–6 tiles per row on widescreen TVs, permanent labels, high contrast and motion settings. |
| Turn the screen into a clock | Open **Clock & idle**. Choose 12 or 24 hours and an idle delay, or open the clock tile. Press a key to return. |
| Start over | Open **Setup & privacy → Reset this layout** and confirm. Other layouts stay intact. |

The controls in the upper right search your saved shortcuts and open Control Centre. If a key is unavailable, the on-screen controls work with a pointer. The system screensaver can still take over.

## Limits and privacy

This edition opens websites. The TV keeps control of native apps, the physical Home button, HDMI and startup. Media playback, sign-in and regional availability depend on each website and browser. Some services require their native app. No streaming access or subscriptions are included.

Home and Family save their settings in this browser when local storage is available. Guest resets after leaving that layout or reloading. Layouts share the same browser session, including website logins. Anyone with the TV can see saved URLs. Never add links with private tokens. The page requests its own assets from GitHub Pages and uses no analytics. Opening an external site connects you to that provider.

If the page fails, try opening the address again in the TV browser. Older browsers may lack the layout or JavaScript features it needs. [Report your model, software version and which control failed](https://github.com/rawnav/vidaa-clean-home-plus/issues/new?template=compatibility.yml) without sharing serial numbers, passwords or private URLs.

## For contributors

The browser edition is in [web](../web/). Open web/index.html to try it from an extracted download. The public site uses the reviewed static files at the root of the gh-pages branch. Bump the cache version in web/offline.js when changing a web asset. Keep vendor modules, the native server, private settings and device backups out of that branch. The [native launcher](COMPATIBILITY.md) has independent device requirements.
