---
layout: ../../layouts/BuildArticle.astro
title: Turning a jailbroken Kindle into an always-on dashboard
description: A practical build journal for a server-rendered Kindle e-ink dashboard, covering Python, Pillow, ENV integration, secure local access and deployment requirements.
guide: true
---

[← Kindle Dashboard project](/projects/kindle-dashboard/) · [ENV Dashboard](/projects/env/)

> This guide records the build and its architecture. The application source and deployment files are not currently public, so it is not yet a complete copy-and-paste installation guide. Missing implementation details are identified below.


A basic Kindle is a lovely screen trapped in a reading app. It is glare-free, holds an image with the frontlight off, and can be found second-hand. I had one gathering dust, so I turned it into a passive dashboard that sits on a shelf and cycles through three pages: outdoor weather and my agenda, the indoor environment, and the health of my home server.

The trick that makes the whole thing simple is that the Kindle does almost nothing. It does not run a browser or an app. A machine on my network draws each page as a greyscale image, and the Kindle just fetches that image and paints it to the screen on a loop. The fonts, data processing, layout and rendering live on the server. A lightweight shell script on the Kindle handles display rotation, power management and battery reporting. Battery life has not been measured for this setup.

This is a write-up of how it went together, including what you need to confirm before following the same path. The project source is not currently public; this guide documents the build rather than providing an application download.

---

## What you need

- A jailbreakable Kindle. Mine is a basic 6 inch Kindle, 11th generation (2022), on firmware 5.19.2.0.1. Compatibility and jailbreak steps depend on the exact model and firmware, so check the [Kindle Modding documentation](https://kindlemodding.org/jailbreaking/) before you start.
- A machine that is always on, to render and serve the pages. A Raspberry Pi, an old laptop or a home server all work. Mine is a small Debian home server.
- Both on the same network.
- A little comfort with the command line and SSH. You do not need to know how to code to follow along, but you will be copying files around and running a few commands.

The data sources are up to you. Mine uses weather data from the [Bureau of Meteorology](https://www.bom.gov.au/), calendar events from Google Calendar, a few sports fixtures from public iCal feeds, environmental readings from the existing [ENV Dashboard infrastructure](/projects/env/), and server stats from a status endpoint I already had. The Kindle reuses ENV collection, timestamps and historical storage; it does not operate another sensor collector or database. The supplied material does not identify the exact BOM product or feed used by the renderer.

---

## Part 1: Jailbreak the Kindle

The jailbreak is what lets you run your own scripts and reach the Kindle over SSH. The scene moves quickly, so treat the specifics below as a record of this build and confirm compatibility against the [current Kindle Modding guide](https://kindlemodding.org/jailbreaking/) before you begin.

On my model the jailbreak used an exploit called SpiderCat. You sideload a specially crafted book, open it with Wi-Fi on, and it opens a hole just long enough to install a small launcher. From there you install a jailbreak manager (I used Jobman) and a package manager so you can add tools.

Two things to do straight after, in order:

- Block over-the-air updates. An automatic firmware update will happily close the hole you just opened and undo the jailbreak. The jailbreak manager has an option to block updates. Turn it on first.
- Enable SSH over Wi-Fi. This is how you will push files and run the dashboard. Do not retain a default root password. Follow the SSH package documentation to set unique credentials or key authentication where supported. Restrict SSH access to a trusted local network and do not expose it through router port forwarding.

Once SSH works, you can reach the device from your server with its local address. Replace the placeholder below with the Kindle address on your trusted network:

```sh
ssh root@KINDLE_IP
```

 That is the whole point of the jailbreak reached. Everything from here is ordinary file copying and shell commands.

One note worth internalising early. The Kindle gets its address from your router over DHCP, so it can change. Reserve a fixed address for it in your router so you are not chasing a moving target every time it reconnects.

---

## Part 2: The renderer

Here is the core idea again, because it shapes everything: the server renders a full-screen greyscale PNG, and the Kindle fetches it. The screen is 1072 by 1448 pixels, 8-bit greyscale. So the renderer produces images at exactly that size.

I wrote the renderer in Python using [Pillow](https://pillow.readthedocs.io/en/stable/), the imaging library. It draws text, lines, icons and simple shapes onto a blank white canvas and saves a PNG. If you can picture laying out a poster with a ruler, you can picture this. Everything is placed by coordinates.

The renderer runs as a tiny web server. When the Kindle asks for a page, the server draws it fresh and hands back the image. Drawing on request, rather than on a timer, means live values like the battery level and the charging state can be passed in the request and reflected immediately. The actual data behind the pages (weather, calendar, sensors) is fetched on a gentle background schedule and cached, so a page request is fast.

A few choices that paid off:

- Keep the Kindle dumb. It should only ever fetch an image and paint it. Leave layout and data processing on the server; the device script still manages rotation, power and battery reporting. This makes the dashboard trivial to change, because you only ever edit the server.
- Render on request for anything live, cache everything slow. Weather does not need fetching every time the screen repaints.
- Fail to blank, never to a fake value. If a reading is missing or stale, the renderer draws a dash, not a zero and not the last good number dressed up as current. A dashboard you cannot trust is worse than no dashboard.

For fonts I used [Inter](https://rsms.me/inter/) for text and an icon font for the weather glyphs, both bundled with the renderer so there is nothing to install on the Kindle.

I run the renderer in a container on the server so it starts on boot and stays up. The container definition and exact application entry point are not included in the supplied write-up.

### Prepare the Python environment

On a host with Python 3 and virtual-environment support installed, these commands create an isolated environment and install the imaging dependency described above. See [Pillow installation](https://pillow.readthedocs.io/en/stable/installation/basic-installation.html) for platform requirements.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install Pillow
```

These commands prepare a dependency only. They do not install the dashboard application. The complete dependency list, supported Python version, weather icon font and version pins still need confirmation from the renderer source.

### Configuration checklist

This records the values supported by the write-up, rather than inventing a configuration-file format.

| Setting | This build / what to confirm |
| --- | --- |
| Output | 1072 × 1448 pixels, 8-bit greyscale PNG for this Kindle |
| Pages | Weather and agenda; indoor environment; home-server health |
| Rotation | Around 45 seconds per page, controlled by the Kindle script |
| Fonts | Inter plus a weather icon font; confirm actual paths and icon-font licence |
| Weather | BOM; confirm product, retrieval method and applicable usage terms |
| Indoor data | Existing ENV readings and history; confirm the read-only interface used |
| Agenda | Google Calendar and public iCal feeds; credentials and calendar identifiers stay private |
| Server status | Existing status source; confirm its schema and local access settings |
| Timezone | Configure the intended local timezone on the server; convert incoming timestamps explicitly |
| Deployment | Confirm bind address, port, container definition, restart policy and startup command |

The exact setting names, filenames, URLs and request parameters are not provided. This table is a preparation checklist, not a working application configuration.

<p class="privacy-note">Screenshots have been anonymised to obscure location, calendar entries and network details while retaining the original dashboard designs. The workspace photograph on the project page has been AI-retouched.</p>

[![The weather and agenda page](/projects/kindle-dashboard/weather.webp)](/projects/kindle-dashboard/weather.webp)

---

## Part 3: The three pages

The look is deliberate: pure black on white, no colour (there is none to use), no boxes, no shadows, no gradients. The reference points are old Braun product design and Swiss typography. On e-ink that is not just taste, it is legibility. Thin grey text vanishes at a glance and from across a room, so secondary text is kept darker than you would use on a lit screen, and strokes are kept thick enough to stay crisp.

The three pages share one small design system, the same header, footer, margins, type sizes and separator weights, so they read as one object rather than three unrelated screens.

Page one is the one you look at most: the current outdoor temperature and conditions, a compact column of metrics (humidity, wind, UV, sunset), a six-hour strip, and below that a seven-day forecast beside your agenda. The agenda fills the space with as many upcoming events as fit, skips empty days, and wraps long titles instead of clipping them.

[![The indoor environment page](/projects/kindle-dashboard/indoor.webp)](/projects/kindle-dashboard/indoor.webp)

Page two is the indoor environment, supplied by [ENV Dashboard](/projects/env/): temperature and humidity as the headline readings, each with its change over the last hour, a 24-hour graph, and the matching outdoor figure for comparison. Below that, air quality with indoor and regional particulate levels on one graph, and atmospheric pressure. Every graph is drawn from real stored readings, with genuine spikes and gaps left intact rather than smoothed into a pleasant lie.

[![The home-server page](/projects/kindle-dashboard/server.webp)](/projects/kindle-dashboard/server.webp)

Page three is the server: uptime and load up top, memory and storage as ring gauges, and a grid of service lights at the bottom. A filled dot is up, and there are distinct marks for down and for unknown, so a failure actually looks like a failure.

---

## Part 4: The Kindle loop

With the server drawing pages, the Kindle side is a short shell script. It does four things.

First, it takes over the screen. The Kindle reading interface will happily repaint over your image, so the script stops that interface. This is the single most common first-time confusion: your image draws correctly for a moment, then the home screen paints back over it. Stopping the reading interface fixes it. The trade-off is that the normal Kindle is gone until you reboot, which is exactly what you want for a ambient e-ink dashboard.

Second, it paints an image. There is a small command-line tool on the device that pushes a PNG to the e-ink panel with a full refresh.

Third, it loops. The script walks through the pages, fetching and painting each one, waiting a set dwell time between them, forever. It also tells the power system not to fall asleep, and it reads the battery level and charging state to pass along in each request so the little battery icon is honest.

Fourth, it survives. A tiny relaunch script, triggered from the device, kills any running copy and starts a fresh one, which is handy after edits.

Keep the dwell time generous. E-ink is not meant to animate, and a slow, calm rotation suits it. Mine sits on each page for around 45 seconds.

---

## Part 5: Deploy and keep it running

The working rhythm is pleasant once set up. To change a page, you edit the renderer on the server and restart it. The Kindle needs no attention at all, because it only ever fetches the latest image. To change how the Kindle behaves (the page order, the dwell time), you push the updated loop script to the device and relaunch it.

Because the device has no normal interface running while the dashboard is up, you relaunch the loop over SSH rather than from the Kindle itself. After a reboot, when the normal interface is briefly back, the on-device relaunch trigger is the easy way to start it again.

One thing to decide early: the dashboard does not start itself after a reboot unless you wire it into the jailbreak's startup hook. I left mine manual at first and added auto-start once I was happy with it. Either is fine, just know which you have chosen, so a power cut does not leave you wondering why the shelf has gone blank.

Mine lives on a power cable, and the battery icon helps catch an accidental unplug. I have not measured unplugged runtime, so this build makes no battery-life claim.

---

### Deployment sequence and missing source details

1. Confirm jailbreak compatibility and secure SSH on the trusted network.
2. Prepare the server environment and the required fonts.
3. Connect the renderer to the confirmed BOM, calendar, ENV and server-status sources. Check units, freshness, timezone handling and missing data before connecting the display.
4. Validate each generated PNG at the Kindle's native resolution. Keep access to the image service within the intended local network.
5. Transfer the actual Kindle rotation script, then verify display takeover, full refresh, dwell time, power handling and battery reporting.
6. Choose manual startup or a documented jailbreak startup hook. Test a device reboot and a server restart so their behaviour is understood.

A copy-and-paste deployment needs the renderer entry point, full dependency manifest, configuration schema, container or service definition, image routes and battery parameters, Kindle display command, rotation/relaunch scripts and supported startup hook. Those files are absent from this package. I have left their commands unspecified rather than providing commands that may not match the build.

## Lessons from the build

A few things that cost me time, so they need not cost you yours.

- Timezones will lie to you. The Kindle and the server may not agree on the local time, and an API may hand back times in UTC. Decide on one local timezone in the renderer and convert everything to it. My clock read the wrong hour until I did.
- Whatever is on the network can move or clash. The Kindle's address changed on a reconnect, and a port I wanted was already in use. Reserve the device's address, and make the server's port configurable rather than assuming one is free.
- Date formats are fussy. One of my data endpoints rejected timestamps that carried fractional seconds and accepted the same timestamp without them. If a request fails with a vague error, suspect the format before the logic.
- Not every integration is possible. I wanted phone reminders on the agenda and spent real time on it before discovering the provider had moved reminders somewhere the old access method could no longer reach. Know when to drop a feature rather than fight it.
- Show the truth, including the gaps. The most valuable habit in the whole build was refusing to fabricate. Blank on missing, break the line on a gap, and label a stale reading as stale. It makes the dashboard something you can actually rely on.

---

## Where it ended up

The result is a calm, glanceable panel that tells me whether to take a brolly, whether the house has got stuffy, and whether the server is happy, all without reaching for a phone. It cost almost nothing, it runs on hardware that was otherwise unused, and keeping the rendering on a server I control makes the layout easier to maintain. The source is not currently public.

If you build your own version, I would love to see it.
