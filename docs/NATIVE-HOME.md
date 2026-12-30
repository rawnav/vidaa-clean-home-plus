# Native Home for VIDAA

This is the lightweight version of the browser Home layout for VIDAA's own Cobalt launcher. VIDAA hosts the JavaScript component on its existing `/Launcher` route. Home needs no browser, web server or phone connection. Apps you open can still need internet access.

**Build status** — The component has been exercised in a simulated VIDAA host. Physical TV validation is pending. It is a component for an existing firmware host, not an App Store package, a complete operating system or a universal installer.

## Build the component

[Download the source](https://github.com/rawnav/vidaa-clean-home-plus/archive/refs/heads/main.zip). Extract it, open Terminal in the project root and use a current Node.js LTS release. No package installation is needed.

```sh
node scripts/home-only.mjs --native --module
```

This creates `native-home.module.js` from the project code, license notices and bundled wallpaper. It reads no TV backup, keys or private configuration. It refuses to overwrite an existing output. **Never replace the TV's Home file with this standalone module.** It depends on the original VIDAA module registry and SDK.

## Build against your own original

The private build targets **Toshiba 55M650ME running V0000.09.09C.P0930**. Check the [reference profile and original fingerprint](COMPATIBILITY.md). A backup of a different UI directory, a modified Home or a newer firmware is insufficient.

1. Keep a separate recovery copy. From your existing local backup, copy the unmodified launcher file corresponding to `operation-ui/apps/launcher/js/app.js` into `.private/stock/home.js` in the project. Use a regular file. Keep both the backup and the result private.
2. Build and verify locally. The standalone component above is optional. These commands reassemble from source.

```sh
node scripts/home-only.mjs --native --build
node scripts/home-only.mjs --native --verify
```

A successful build creates `.private/native-home/home.js`. Verification compares it byte for byte with a fresh assembly using the matching original. Neither command connects to the TV. The existing Plus build, settings and phone server are left alone.

**Stop at verification.** A local match does not establish device compatibility or recovery. The Plus first-install script targets a different bundle and cannot upgrade a customized TV to this build. Keep the working installation in place pending device-specific validation and an independent [recovery plan](RECOVERY.md).

### If a local coding assistant has access to your TV project

```text
Work offline in my existing VIDAA project and its local backup folders.
Find the original launcher by checking the exact SHA-256 in
docs/COMPATIBILITY.md. Do not use a modified launcher or change the hash.
If there is an exact match, preserve the original, use a private copy
and follow docs/NATIVE-HOME.md to build and verify Native Home.
Never overwrite an existing backup or build. Report the verification
result or the missing input. Do not upload any files or connect to the TV.
```

## Using the TV remote

- The D-pad navigates installed apps. OK launches through VIDAA's app service, which retains its own access checks. Up from the first row reaches All apps, Inputs, TV settings and Preferences.
- Hold OK on a Home tile to move it or remove it from favorites. Removing a favorite leaves the app installed. The Store stays last when available.
- Preferences selects Home, Family or Guest, changes row width, edits favorites and toggles Lite mode. Guest changes stay in memory. The profiles are layouts, not separate security accounts.
- Back from the main grid returns control to VIDAA. Other native routes and the original screensaver stay with the host.

The component renders up to two rows of tiles, uses local icons with text fallbacks, and suspends its clock when hidden. It releases timers and key handlers on deactivation. The host decides which apps and inputs it exposes. A browser shortcut will not create a native app. The separate [Plus build](INSTALL.md) retains its media rows, metadata integration and phone remote.
