# VIDAA Clean Home Plus

**[Build Native Home](docs/NATIVE-HOME.md)** · [Check compatibility](docs/COMPATIBILITY.md) · [Open the browser edition](https://rawnav.github.io/vidaa-clean-home-plus/)

**Native Home** brings the browser layout to VIDAA’s own launcher. It uses the TV’s installed apps, inputs, settings and remote without a browser or server. The component builds offline. Hardware validation is pending.

| Edition | What it gives you | What you need |
| --- | --- | --- |
| [Native Home](docs/NATIVE-HOME.md) | Installed app grid, HDMI and local layouts | A VIDAA host. Private assembly targets the reference Toshiba firmware only. No universal installer. |
| [Browser](docs/TV-BROWSER.md) | Web shortcuts, local layouts, search, idle clock and Lite mode | A compatible TV browser. Streaming support varies. The TV still controls native apps, HDMI and the Home button. |
| [Native Plus](docs/INSTALL.md) | Installed apps, HDMI, Continue Watching and phone remote | The exact reference TV and firmware, a verified private build and independent recovery. Experimental. |

## Native launcher

The following settings and screenshots cover **Native Plus**. The [Native Home build](docs/NATIVE-HOME.md) is separate.

In **Home Preferences → Display & performance** choose a six-tile or classic dock, switch to **Apps only** to skip movie feeds, hide the pairing QR or change clock, weather and title rotation settings. **Lite mode** pauses video wallpaper, motion, artwork colour sampling, weather and title rotation. Use Apps only and Lite together for the quietest Home screen.

**[Download the project and offline demos](https://github.com/rawnav/vidaa-clean-home-plus/archive/refs/heads/main.zip)** · [Check native compatibility](docs/COMPATIBILITY.md) · [Setup options](#set-up-with-ai) · [♥ Support the project](DONATE.md)

![Native launcher before the six-tile update. Real Clean Home Plus Home screen with the app dock and trending titles](docs/screenshots/home.jpg)

*Real TV capture of the earlier native layout. Pairing QR and location are concealed. Available rows and apps depend on your setup.*

## Screenshot gallery

| Continue Watching | Where to watch |
| --- | --- |
| [![Continue Watching row with private titles concealed](docs/screenshots/continue-watching.jpg)](docs/screenshots/continue-watching.jpg) | [![Streaming provider picker on the TV](docs/screenshots/where-to-watch.jpg)](docs/screenshots/where-to-watch.jpg) |
| Resume progress from a configured app. Viewing titles are concealed. | Choose a provider for the selected title. |

[![Selected app in the Home dock](docs/screenshots/apps.jpg)](docs/screenshots/apps.jpg)

*App dock detail from the real display.*

### Phone remote

[<img src="docs/screenshots/phone-remote.jpg" alt="Phone remote showing a typing field, directional pad and playback controls" width="300">](docs/screenshots/phone-remote.jpg)

*The live remote interface rendered at phone width, with pairing details omitted.*

## Try it on your computer

1. Download the ZIP above and extract it.
2. Open **start.html**. Choose the Home or phone remote demo.
3. Enter your TV’s retail model and software version to see the right next step.

The demos and compatibility check run locally. They require no account, API key or TV connection.

## Set up with AI

**Experimental · Toshiba 55M650ME on V0000.09.09C.P0930 only.** You can check any model without connecting to it. Installing on the reference TV still requires authorised root access, a verified backup and a verified private build. A failed install can leave Home unusable.

Open the extracted project in a local coding assistant such as Codex or Claude Code. Copy this prompt into a new session.

```text
Help me set up VIDAA Clean Home Plus. Read docs/AI-SETUP.md in this
folder and follow its local checks. Ask for my TV model and software
version first. Explain any blocker in plain language. Keep credentials,
private builds and backups out of chat. Stop before connecting to my TV.
```

**Prefer Terminal?** [Build Home locally](docs/INSTALL.md#build-home-locally) from your own verified original. Run this from the extracted folder on macOS or Linux with Bash and Node.js.

```bash
bash scripts/setup.sh
```

This runs locally and leaves the TV untouched. [Continue with a prepared build](docs/INSTALL.md#first-install) · [Check another model](docs/COMPATIBILITY.md) · [Recovery](docs/RECOVERY.md)

## What changes on the TV?

| Everyday task | Clean Home Plus |
| --- | --- |
| Find an app or input | Keep favourites in a dock without sponsored rows. Hold OK to edit favourites. |
| Resume a show | See progress from configured integrations such as Jellyfin, Stremio, Nuvio and AIOStreams. |
| Pick where to watch | Open a title directly where supported. Some apps only support search or opening the app. |
| Search from the sofa | Scan the private QR code and use your phone keyboard, swipe pad or volume controls. |

The launcher does not remove ads inside apps. Streaming services, accounts and media are separate.

## Already installed?

[Pair your phone](docs/INSTALL.md#phone-remote) · [Report compatibility](https://github.com/rawnav/vidaa-clean-home-plus/issues/new?template=compatibility.yml) · [Return to stock Home](docs/RECOVERY.md)

## Help keep it free

I started working on this because switching inputs and finding an app on our family TV should be easy. If it helped in your home, [see how to support the project](DONATE.md). Contributions are optional and every feature is free. You can also star the repo or share a [compatibility report](https://github.com/rawnav/vidaa-clean-home-plus/issues/new?template=compatibility.yml).

## For contributors

Run `bash tests/check.sh` with Bash and Node.js to check the public files, demos, private builder and installer guards offline. See [private build requirements](docs/PORTING.md), [privacy](docs/PRIVACY.md) and [security](docs/SECURITY.md) before sharing a report.

This is a noncommercial community fork of [nineodernein/hisense-vidaa-clean-home](https://github.com/nineodernein/hisense-vidaa-clean-home), built on [alvidaa](https://github.com/carteakey/alvidaa) and [Free My TV](https://github.com/felipericardo/tv-launcher). Covered contributions use [PolyForm Noncommercial 1.0.0](LICENSE). Retain all [notices](NOTICE.md), [credits](CREDITS.md) and applicable MIT licences. See [licence scope](LICENSE-SCOPE.md). No warranty or affiliation with Hisense, Toshiba, VIDAA or app providers.
