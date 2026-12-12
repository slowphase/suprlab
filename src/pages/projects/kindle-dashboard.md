---
layout: ../../layouts/BuildArticle.astro
title: Kindle Dashboard
description: Repurposing a jailbroken Kindle as an ambient e-ink dashboard for weather, indoor environmental data and server monitoring using Python and a home server.
---

An unused Kindle, repurposed as an ambient e-ink dashboard. Weather, calendar events, indoor conditions and server health, all rendered on a home server and delivered to a device that simply displays them.

[Read the build guide →](/guides/kindle-dashboard/) · [Explore ENV Dashboard →](/projects/env/)

![The Kindle in the author's workspace, on a stand beside a speaker](/projects/kindle-dashboard/workspace.webp)

<p class="privacy-note">The approved workspace photograph has been AI-retouched, with identifying screen details obscured. Dashboard screenshots in the build guide have been anonymised; the interface designs are retained.</p>

## From a reading device to a display

I had a basic Kindle doing nothing. It is a beautiful screen: glare-free, readable across a room, with an e-ink panel that keeps a static image visible with the frontlight off. That is wasted on a device locked into a reading app, so I jailbroke it and turned it into a passive dashboard that lives on a shelf.

The whole design rests on one decision: the Kindle does almost nothing. A home server renders each page as a greyscale image, and the Kindle simply fetches it and paints it on a loop. No browser or app on the device. A lightweight shell script handles page rotation, power management and battery reporting. The layout, data processing and rendering live on the server, which makes the pages straightforward to change. I have not measured battery life for this setup.

---

## Three pages, one glance

It cycles through three screens, all sharing one quiet black-on-white design built for e-ink and a view from across the room.

The first is outdoor weather and my agenda: current conditions, an hourly strip, a seven-day forecast and the day ahead. The second is the indoor environment: temperature, humidity, air quality and pressure, each with a 24-hour history drawn from stored readings in the existing [ENV Dashboard infrastructure](/projects/env/). The Kindle consumes those environmental readings rather than duplicating their collection and storage. The third is the home server: uptime, load, memory and storage as ring gauges, and a grid of service lights.

In the working dashboard, readings come from the configured data sources. A missing reading shows a dash, a gap in a graph stays a gap, and a stale value is marked stale, so it is a dashboard you can actually trust.

---

## A quiet design for e-ink

The reference points are old Braun product design and Swiss typography: clear hierarchy, generous space and strong black-on-white contrast. The three pages share margins, type sizes and separator weights, so they read as one object.

## How it works

A small Python renderer on the server produces full-screen greyscale PNGs and serves them over the local network. The Kindle runs a short shell loop that takes over the screen, fetches each page in turn, and paints it with a full e-ink refresh. To change anything, I edit the server. The Kindle script manages display rotation, power and battery reporting. Changes to the rendered layouts stay on the server.

The separate [build guide](/guides/kindle-dashboard/) covers the architecture, dependencies and deployment process, and identifies the implementation details still needed for a complete reproduction.
