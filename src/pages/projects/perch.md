---
layout: ../../layouts/PerchJournal.astro
title: perch. — A little companion for my desk
description: I built a tiny desk companion with a pixel art creek and a talking robot called Milo on a 1.54-inch Waveshare screen.
---

One of the first things I wrote down when I started working on perch. was that the platypus had to turn around properly.

I wanted a little bit of the Sunshine Coast hinterland on my desk. So I built a creek on a 1.54-inch Waveshare touchscreen. The light changes with the time of day, the rain follows the weather outside and, if I look up at the right moment, there’s a platypus.

<figure><img class="desk" src="/projects/perch/desk.webp" alt="The white Waveshare beside my mechanical keyboard, with Milo smiling on the blue ask. screen."><figcaption>perch. beside my keyboard, with Milo ready for a question.</figcaption></figure>

I’d given an old [Kindle](/projects/kindle-dashboard/) a second job as a dashboard. I also had a perfectly good pocket computer in the Cardputer. After building [slowphaseOS](/projects/slowphaseos/) for it I knew how much I could cram onto a small screen if left unsupervised. This time I had a fairly specific idea of what I wanted to see when I looked up from my work. Ideally, a kookaburra sitting on the same branch it was on last week.

## Four things on a very small screen

The [Waveshare ESP32-S3-Touch-LCD-1.54](https://docs.waveshare.com/ESP32-S3-Touch-LCD-1.54) packs a surprising amount into that little square. It has a microphone, a speaker, a card slot and three physical buttons. I wanted to be able to find my way around by feel. There’s only so much of a 240-pixel screen you can see with your thumb in the way.

| Component | What I’m using |
| --- | --- |
| Processor | ESP32-S3R8, two Xtensa LX7 cores up to 240 MHz |
| Memory | 512 KiB internal SRAM, 8 MiB PSRAM, 16 MiB flash |
| Display | 1.54-inch IPS LCD, 240 × 240 pixels, capacitive touch |
| Controls | Three buttons and a QMI8658 motion sensor for orientation |
| Audio | ES7210 microphone input, ES8311 audio codec and built-in speaker |
| Connections | 2.4 GHz Wi-Fi, USB-C and microSD. The board also supports Bluetooth LE |
| Power | USB or rechargeable battery |
| Software | Firmware 1.0.0, written in C++ with ESP-IDF. Native and browser previews share the renderer |

I wanted the same three buttons to make sense in every app, so I wrote the interface around them. On startup you go straight to the launcher. A little island, a cassette, a robot and a cog take turns in the centre of the screen.

<figure><div class="screens n4"><img loading="lazy" src="/projects/perch/launcher-biome.webp" alt="A little green island selected in the biome. launcher"><img loading="lazy" src="/projects/perch/launcher-minutes.webp" alt="An orange cassette selected in the minutes. launcher"><img loading="lazy" src="/projects/perch/launcher-ask.webp" alt="A blue robot selected in the ask. launcher"><img loading="lazy" src="/projects/perch/launcher-settings.webp" alt="A pale cog selected in the settings. launcher"></div><figcaption>The launcher in its four positions. I rendered the screens in this journal using the firmware’s own drawing code and sample data.</figcaption></figure>

Left and Right move around the carousel, Centre opens the app and holding Right takes you home. You can also tap the arrows and the artwork. The white outline in a menu tells you what Centre will do next. I kept adjusting the text inside those outlines. A pixel too high looks surprisingly wrong at this size. The lettering is rendered into small masks ahead of time, so I can check the same type on my Mac and on the device.

At one stage there were six apps. I’d built timers and a screen for checking my AI subscription allowances. The latter even had a helper running on my Mac. I took both apps out, removed the helper and closed up the gaps. Four felt about right.

## biome.

<figure><div class="screens n4"><img loading="lazy" src="/projects/perch/creek-dawn.webp" alt="Mist behind the kookaburra at dawn"><img loading="lazy" src="/projects/perch/creek-noon.webp" alt="Sun on the bank and a platypus in the water at noon"><img loading="lazy" src="/projects/perch/creek-dusk.webp" alt="An orange sun reflected in the creek at dusk"><img loading="lazy" src="/projects/perch/creek-night.webp" alt="Moonlight between the trees at night"></div><figcaption>Creekside at four times of day. The viewpoint stays the same as the light moves across the water.</figcaption></figure>

The creek was the first thing I wanted working. I liked the idea of being familiar enough with a place to notice when something was different. You might catch a water dragon on the bank or see flying foxes crossing the gap between the trees. You can leave it for a fortnight and nobody needs feeding.

One early test involved trying to get the platypus to dive with a tap. It didn’t. I ended up taking tap gestures out of the creek altogether. I was quite happy to watch it swim, turn and dive in its own time.

In Auto, the weather outside my window sets the scene on the screen. The Waveshare gets local conditions directly from Open-Meteo. When a shower passes over the creek, the rain stops before the trees have dried out. For a little while afterwards, drops still fall from the leaves.

At night, the board calculates the phase of the moon. If there’s a thin crescent outside, there’s a thin crescent above the creek. I like that I can look up from my desk and recognise the evening.

<figure><img loading="lazy" width="1536" height="1024" src="/projects/perch/creek-desk.webp" alt="A moonlit creek glowing on the Waveshare beside the keyboard in low light."><figcaption>Creekside after dark. An AI illustration based on my desk photo and the firmware’s night scene.</figcaption></figure>

The creek runs on the device itself. A short press of Left brings up the environment controls, which are particularly handy when you want to work on the moon at lunchtime.

<figure><div class="screens n2"><img loading="lazy" src="/projects/perch/creek-storm.webp" alt="Rain streaking across the creek during a storm"><img loading="lazy" src="/projects/perch/biome-environment.webp" alt="Environment controls with noon, sun and eight residents selected"></div><figcaption>I can set the light and weather independently. Eight enables the full cast. Who actually turns up is another matter.</figcaption></figure>

A single 16-bit frame takes 115,200 bytes. That’s over a fifth of the chip’s internal RAM before drawing a second frame, doing anything with sound or connecting to Wi-Fi. The extra PSRAM helps with space. There’s still the matter of how often you touch each pixel.

The glow around the moon meant going over some pixels several times. Working out how the layers of light overlapped in advance meant I could blend the result once. On USB with eight residents enabled, clear weather and a 30 fps target, the night scene went from 16.67 to 18.67 frames a second across two successive test builds. Dusk actually went backwards a little. Sunny midday reached 27 on the later build.

I’d called the setting ‘Balanced 30’. Thirty was the target. In the end I kept that behaviour, took the setting out and stopped chasing fractions of a frame.

## ask.

<figure><div class="screens n3"><img loading="lazy" src="/projects/perch/ask-ready.webp" alt="Milo waiting above the hold to talk button"><img loading="lazy" src="/projects/perch/ask-listening.webp" alt="Milo listening with the instruction to release to ask"><img loading="lazy" src="/projects/perch/ask-captions.webp" alt="A two-line example caption beneath Milo"></div><figcaption>Milo waiting, listening and answering. I can mute his voice and tap through the text myself.</figcaption></figure>

Milo is the little blue fellow on the launcher. I hold Centre or the bar on the screen, ask a question and let go. I gave him a rather proper British voice and a slightly less proper sense of humour.

He can ask [env.](/projects/env/) for the temperature inside or the latest outdoor reading. Early on, he quite confidently told me it was ‘twenty-nine two’ degrees inside. The decimal point looked fine on the screen. I had to make sure he said it as well.

The trickier problem was getting two lines of text to keep up with him. He’d finish a sentence and the next one would appear bang on time. Halfway through a long sentence he could be several words into the next page while I was still looking at the previous one.

I started asking ElevenLabs for the timing information that goes with the speech. The device can now look up when the first word on each page is spoken and turn the page as playback reaches it. I tested that by asking Milo to explain how dolphins sleep in two long sentences. The captions kept up all the way through. The earlier estimate is still there if the timing information is missing.

## minutes.

The orange cassette opens [minutes.](/projects/minutes/). Say I’m working on the creek and I’ve finally figured out why the moon looks wrong. I can talk through what I changed while it’s still in my head. A week later, I’d much rather search for “moon” than listen to half a dozen files called something like “Recording 4”.

<figure><div class="screens n3"><img loading="lazy" src="/projects/perch/minutes-home.webp" alt="The orange record button and available recording time"><img loading="lazy" src="/projects/perch/minutes-recording.webp" alt="Four seconds into a recording on the microSD card"><img loading="lazy" src="/projects/perch/minutes-library.webp" alt="Two example recordings in the library, one marked sent"></div><figcaption>With the cassette selected, I press Centre once to open the app and again to start recording.</figcaption></figure>

I can dictate a rough draft, keep a spoken build log or sketch out an idea for the next project. The audio goes straight to the microSD card, so all of that works offline. I can listen back on the spot. If automatic upload is on, the device queues a copy for my home server until Wi-Fi is available again.

I choose what to transcribe in the web library. ElevenLabs turns the audio into searchable text, and I can have Claude pull out a summary and a list of things to try next. For an interview or meeting where everyone has agreed to be recorded, I can also put names to the different speakers in the transcript. The original audio stays available if I want to check the wording.

## What leaves the desk

<figure><picture><source media="(max-width: 640px)" srcset="/projects/perch/architecture-mobile.svg"><img loading="lazy" src="/projects/perch/architecture.svg" alt="Data flows between the Waveshare, my home server and external providers, explained below"></picture><figcaption>Creekside checks the weather directly. Milo goes through my home server.</figcaption></figure>

I call the server Blackbox. It runs Milo and the minutes. web library. A voice question goes over Wi-Fi to Milo, who sends the audio to ElevenLabs for transcription. He can handle some questions himself, including looking up a reading from env. General questions go to Anthropic. With speech enabled, ElevenLabs reads the answer and Milo sends the sound, text and timing information back to the device.

That means even asking aloud for a local temperature needs an internet connection. If there’s no Wi-Fi, Milo has a small repertoire of recorded replies on the card to break the news. I disconnected the network and asked three times. I got three different excuses.

## settings.

<figure><div class="screens n3"><img loading="lazy" src="/projects/perch/settings-home.webp" alt="Settings menu with Wi-Fi, environment and diagnostics"><img loading="lazy" src="/projects/perch/settings-display.webp" alt="Display controls for orientation, backlight, scene and colour"><img loading="lazy" src="/projects/perch/settings-sound.webp" alt="Master volume, mute, app volumes and speaker test"></div><figcaption>The display and sound controls. I can leave rotation on automatic or choose which edge the USB cable comes out of.</figcaption></figure>

I use my phone to set up Wi-Fi. I can change the backlight and colour, set individual playback volumes and check the buttons, memory and frame rate in diagnostics. The first creek looked lovely on my Mac and remarkably washed out on the actual panel. I adjusted the panel colours and checked the creek again at dawn, dusk and in the rain.

Early on, unplugging the USB cable turned the whole thing off. On battery it would run quite happily for as long as I kept my finger on the power button. I needed to switch on the circuit that keeps the board powered early in startup, before getting on with the display.

In a later endurance test the creek ran for 8 hours and 33 minutes from unplugging to the logged low-battery shutdown, with Auto, eight residents, the 30 fps target and the backlight at 65%. That’s one run on my unit.

## Where I’ve left it

I’m calling this personal build 1.0.0.

For now I’ve put the creek back on Auto. One thing I quite like about it is that I can miss the platypus entirely. It’ll be along again.
