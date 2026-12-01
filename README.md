# Rhei's Daybook

Live app: https://daybook-brief.vercel.app

A minimal daily reading page backed by public RSS and Atom feeds. It shows headlines and short excerpts with links to the original sources. Morning mode favors recent news and research; evening mode selects a separate set of long-form publications.

## Run locally

Requires Node.js 18 or newer. No external packages are needed.

```sh
npm run dev
```

Open http://localhost:3000. The feed endpoint reads `feeds.json`; add or remove RSS/Atom feed URLs there. Sources marked `longread` are prioritized in the evening brief. The app can load up to 10 public Substack newsletter URLs saved in that browser; the source-entry interface is currently hidden while the user curates a list.

## Deploy on Vercel

Import this folder as the project root, or run `vercel` from this directory. No environment variables are needed for the live web brief. Chinese mode translates article headlines and excerpts through MyMemory and caches translations in the browser; if translation is unavailable, the original text is shown. The API runs in a Vercel Function and caches feed responses briefly.

The sources are public feeds from the reading list, including TechCrunch Latest and Venture, Noema, Quanta Magazine, Guardian Science, Ars Technica, and Semafor. The latter two and Semafor were already connected. Substack sources are added per browser. RSS availability and excerpts are controlled by each publisher; paid, blocked, or removed feeds may stop updating.

## Current scope

The production deployment is running in Vercel Singapore (`sin1`). Its team SSO protection is enabled, so opening the stable URL may require signing in to the associated Vercel account. The page refreshes live when opened. It does not yet send scheduled email or phone notifications, synchronize a user's custom sources across devices, or store briefing history. Those require notification credentials and persistent storage.
