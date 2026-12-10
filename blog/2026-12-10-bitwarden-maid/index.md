---
slug: bitwarden-maid-cleaning-up-20-years-of-passwords
title: 'Bitwarden Maid: A Self-Hosted App to Clean Up 20 Years of Old Passwords'
date: 2026-12-10
author: Dustin Davis
description: 'Six years ago I imported over a decade of LastPass logins into Vaultwarden and never cleaned them up—then added six more years of passwords on top. I built Bitwarden Maid to swipe through them, wipe out duplicates, and bulk-delete retired emails.'
categories:
  - Projects
  - Tools
banner: ./images/banner.jpg
bannerCredit: ''
---

About six years ago I migrated from LastPass to my self-hosted [Vaultwarden](https://github.com/dani-garcia/vaultwarden) instance. I imported more than a decade of old logins, never bothered to clean them up, and then spent the next six years piling new accounts on top of them.

By the time I finally looked at the total, I had **almost 2,000 saved logins** spanning roughly twenty years of internet history. My vault was full of accounts for websites that shut down a decade ago, logins tied to old work email addresses I haven't had access to in years, and two or three duplicate copies of the same site left behind along the way.

Bitwarden's built-in UI is fine for looking up a password, but it's painful for auditing 2,000 entries. Scrolling through a giant list, clicking into an item, confirming a delete, and losing your place gets old after about five minutes.

What I wanted was something I could open on my phone for a few minutes on the couch—or in a browser at my desk—look at my logins one by one, and quickly decide: **keep it or sweep it**.

So I built **[Bitwarden Maid](https://github.com/djedi/bitwardenmaid)**.

## One-by-one triage

The main screen is a card deck. It sorts your vault oldest-first by default, so the dusty 2006–2012 accounts float right to the top.

![Bitwarden Maid desktop triage view showing an 18-year-old MySpace login card with Sweep and Keep buttons](./images/triage-desktop.png)

On a phone, you swipe left to **Sweep** (delete), right to **Keep**, or up to **Skip** for later. On desktop, you can click the buttons or fly through cards with the keyboard (`←` Sweep, `→` Keep, `↓` Skip, and `Z` to Undo).

Each card shows the domain (with a link to open it if you want to check whether the site still exists), how many years it's gone untouched, whether it has 2FA/TOTP configured, and a quick toggle to reveal or copy the username and password.

Your progress is saved locally in SQLite, so anything you mark **Keep** stays out of the queue next time you open the app. You can clean 30 logins on your phone tonight and pick up right where you left off tomorrow.

![Bitwarden Maid mobile triage view with bottom navigation tabs and duplicate count badge](./images/triage-mobile.png)

## Smart duplicate cleaner

LastPass imports love leaving behind multiple entries for the same account—one saved under `amazon.com`, another under `smile.amazon.com`, another under `www.amazon.com` with an older password.

The **Duplicates** tab groups matching logins together (normalizing common auth prefixes like `www.`, `accounts.`, `login.`, and `smile.`, while keeping genuinely different subdomains like `jira.company.com` and `wiki.company.com` separate).

![Bitwarden Maid duplicate cleaner automatically picking the richest copy to keep and marking redundant copies to sweep](./images/duplicates.png)

For each group, Bitwarden Maid automatically recommends the best copy to keep—favoring entries with 2FA, favorites, notes, and the newest revision date—and lets you sweep all the redundant copies in one click. You can override the pick on any group with a single tap.

## Mass-deleting old email addresses

Some of the biggest wins come from accounts tied to old jobs or retired email addresses. Instead of hunting those down one by one, the **Bulk Sweep** tab scans your vault and lists every email address and email domain it finds as clickable chips.

![Bitwarden Maid old email and bulk cleaner with an old work email selected and matching logins previewed](./images/bulk-sweep.png)

Tap an old work email (or type your own filter by email, website domain, keyword, age, or missing URL), review the preview list, uncheck any exceptions you still want to hang onto, and sweep the rest in one shot.

## Safe by default

By default, Bitwarden Maid **moves deleted items to your Bitwarden/Vaultwarden Trash** instead of permanently erasing them. That gives you 30 days of safety inside Vaultwarden, plus an **Undo** button right in the triage view and a **History** tab where you can restore anything you swept by mistake. If you prefer permanent deletion, there's an opt-in toggle in Settings.

## Spin it up with one command

Bitwarden Maid is built with a Rust backend, a Svelte 5 frontend, SQLite for triage state, and the official Bitwarden CLI (`bw`) under the hood—all packaged into a multi-arch Docker image (`linux/amd64` and `linux/arm64`) on GitHub Container Registry.

You can run it locally or on your home server with a single command:

```bash
docker run -d \
  --name bitwardenmaid \
  -p 3030:3030 \
  -v bitwardenmaid_data:/data \
  --restart unless-stopped \
  ghcr.io/djedi/bitwardenmaid:latest
```

Or with Docker Compose:

```yaml
services:
  bitwardenmaid:
    image: ghcr.io/djedi/bitwardenmaid:latest
    container_name: bitwardenmaid
    restart: unless-stopped
    ports:
      - "3030:3030"
    volumes:
      - ./data:/data
```

Open `http://localhost:3030` in your browser and connect to your Vaultwarden or Bitwarden server.

If you have 2FA enabled, the smoothest way to connect is with your **Personal API Key** (*Account Settings → Security → Keys → View API Key* in Vaultwarden or Bitwarden) plus your master password. Standard email, password, and 2FA codes work too.

### Tip: Run it on your computer, swipe on your phone

One of my favorite ways to use Bitwarden Maid is to spin up the container on my Mac or home server, **unlock the vault from my desktop browser** (where typing a long master password or pasting an API key is much easier), and then switch over to my phone to actually swipe through the cards.

As long as your phone is on the same Wi-Fi network (or connected over [Tailscale](https://tailscale.com)), grab your machine's IP address:

```bash
# macOS (Wi-Fi)
ipconfig getifaddr en0

# Linux
hostname -I | awk '{print $1}'

# Tailscale
tailscale ip -4
```

Then open `http://<your-ip>:3030` in Safari or Chrome on your phone. Because the container keeps the vault unlocked in memory and saves your triage progress in SQLite, you'll drop right into the swipe deck without having to log in again—and you can even add it to your home screen for quick couch cleanup sessions.

If you just want to see how it feels before connecting your real vault, click **Try Demo Vault** on the login screen. It loads 40 fake 20-year-old accounts—MySpace, Blockbuster Online, old work emails, and LastPass duplicates—so you can swipe around risk-free.

## A quick note on security

Bitwarden Maid is meant to be **self-hosted on your own machine or private LAN/Tailscale network**, not exposed openly to the public internet. While you're cleaning, it keeps an unlocked `bw serve` session in memory so you can jump back in from your phone without re-typing your master password every time. Your master password is never written to disk, and when you're done cleaning, just hit **Settings → Lock & Disconnect Vault** (or stop the container).

The code is open source under the MIT license at **[github.com/djedi/bitwardenmaid](https://github.com/djedi/bitwardenmaid)**. If your vault is also a museum of 2000s logins, give it a spin and enjoy watching that counter drop.
