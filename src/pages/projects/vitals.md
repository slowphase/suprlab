---
layout: ../../layouts/Vitals.astro
---
I wore my WHOOP every day. I hardly ever opened the app.

Most mornings I wanted to know how I’d slept and whether that was about normal for me. Somewhere in the app was enough information to answer both questions several times over.

I’d been looking at what might replace the band when my subscription ran out and had got as far as comparing which bands would let me get at my own data. It occurred to me that I hadn’t asked that question of the one I was wearing.

As it turns out, quite a bit of it was available through [WHOOP’s API](https://developer.whoop.com/api/). I had several months of readings to play with and a fairly short list of things I actually wanted to see. Enough, I thought, to fill a page.

<figure><img src="/projects/vitals/activity.png" alt="The vitals. demo showing four cards, a stepped graph of today’s activity and two workouts."/><figcaption>vitals. with Activity selected. All the readings and workouts in these screenshots are fictional.</figcaption></figure>

## One page, one graph

The first version had four cards across the top. Recovery, Sleep, Strain and Steps. I was quite happy with that until I considered what a decent bike ride would look like on a step counter.

Steps became Activity. I can still see how much walking I’ve done, but now my ride appears underneath the graph. I can open it for a look at things like average heart rate and distance, provided the device recorded them.

The graph stays put. Tap Sleep and I can see how the week went. Tap resting heart rate and I can look back over a month. There’s a date at the top of the page and everything underneath it has to agree on what that date means.

That last bit took a while.

## Making sense of the data

One of the first things I discovered was that WHOOP and I had slightly different ideas about what constituted a day.

WHOOP organises its data into [physiological cycles](https://developer.whoop.com/docs/developing/user-data/cycle/), which are governed by sleep and recovery rather than the calendar. That makes perfect sense from a physiological perspective, but it complicates things slightly when you're trying to build a dashboard with a date picker.

I ended up using the end of each main sleep as the reference point for sleep and recovery, while workouts are recorded against their start date. Step counts remain tied to WHOOP’s own cycles, which explains why the totals might differ from another device.

Then there’s the afternoon nap.

<figure><img src="/projects/vitals/sleep.png" alt="Seven days of sample sleep records with light, deep and REM sleep, time awake and a separate nap."/><figcaption>Seven hours and 47 minutes overnight. The 22 minutes after lunch get their own entry.</figcaption></figure>

I wanted to know how much sleep I’d had when I got up that morning. A kip on the sofa after lunch shouldn’t improve the answer retrospectively.

I’d also planned to draw one of those lovely graphs showing when you drifted in and out of deep sleep. The [sleep records](https://developer.whoop.com/docs/developing/user-data/sleep/) I get tell me how long I spent in each stage, but give me no way to put the stages in order. I could have drawn a very convincing graph of an entirely fictional night’s sleep.

I settled for the totals.

## The timestamp that barely moved

Before I built the dashboard, I had a small Python script check for changes once a minute. I’d set aside three days for this. The first 24 hours were interesting enough that I switched over to the permanent collector early.

On my account, the median interval between changes I saw in steps, strain and energy expenditure was ten minutes for each. That tells me how often I saw a different figure. How long it took an individual step to get from my wrist to the API is anybody’s guess. Sitting at a computer waiting for a step counter to change also has its limitations as an experiment.

The surprise was a field called `updated_at`. **I saw the measurements within a cycle change 142 times. The timestamp changed twice.**

Here’s a small example of the problem. You can try it in Bash with [jq](https://jqlang.org/) installed. Both readings are made up.

```bash
jq -s '
  .[0] as $a | .[1] as $b |
  {
    same_cycle: ($a.id == $b.id),
    same_timestamp: ($a.updated_at == $b.updated_at),
    steps_changed: (if $a.step_count == null or $b.step_count == null
                    then null else $a.step_count != $b.step_count end)
  }' <<'JSON'
{"id":42,"updated_at":"2026-01-10T02:00:00Z","step_count":3100}
{"id":42,"updated_at":"2026-01-10T02:00:00Z","step_count":3360}
JSON
```

All three answers come back `true`. Same cycle, same timestamp, another 260 steps.

I’d been hoping to skip records I’d already seen by checking the timestamp. That would have missed 140 of those changes. Keeping the highest reading wouldn’t have worked either. I watched an earlier energy total get revised downwards.

So I compare the measurements themselves and record when I saw them. That’s how I can draw the staircase in the first screenshot. For a day I imported from three months ago, all I have is the final count. I can put it on a monthly graph, but I can’t tell you when I went for a walk.

## What was normal at the time?

If I go back to a Wednesday in October, I want to know how my resting heart rate compared with the month leading up to that Wednesday. Today’s readings don’t get a vote.

<figure><img src="/projects/vitals/heart.png" alt="A month of sample resting heart rates with a gap in the graph and the number of days behind each average."/><figcaption>The small figure beside each average tells me how many days I actually have to work with.</figcaption></figure>

Each figure along the bottom has its own count. A day with a resting heart rate and no blood oxygen reading contributes to one average and stays out of the other. With fewer than two readings I leave the comparison blank.

## How it runs

Two Python processes run on my home server. The collector uses [OAuth](https://developer.whoop.com/docs/developing/oauth/) to access the records I’ve authorised and renews its own access. It works through the history in batches, then checks recent cycles every two minutes and sleep, recovery and workouts every five. Every six hours it revisits at least a week’s worth of records to pick up corrections.

The other process is a small FastAPI application with read-only access to an encrypted SQLite database using [SQLCipher](https://www.zetetic.net/sqlcipher/). JavaScript draws the graphs in the browser using SVG. Opening the page ten times in a morning makes precisely no difference to how often I bother WHOOP.

The application and its source are private. I tested a backup by restoring it separately and comparing the dashboard it produced with the original. The WHOOP credentials and temporary scores stayed out of that copy.

## What happens when I change bands?

That was the question that got me started, and I’ve only answered part of it.

I can choose how I look at the readings. I still rely on WHOOP to process them, and its [API terms](https://developer.whoop.com/api-terms-of-use/) place limits on copying and keeping data. I haven’t established what I could retain after my subscription ends. Even now, I only display Recovery and Strain scores temporarily.

I’d probably start with sleep if I tried another band. Before I joined two years of figures with a line, I’d want to know what the second device did with that nap.

For now, I can open the page, see how I slept and get on with the day. Given how much time I’ve spent building it, I’m quite pleased with how little time I spend looking at it.

