<div align="center">
  <a href="https://erry.dev/">
    <img src="public/avatar-circle.avif" alt="Jerry K Jia" width="80" height="80">
  </a>
  <h3>Jerry K Jia's Personal Site</h3>
  <p><a href="https://erry.dev/">erry.dev</a></p>
</div>

|                       Light                        |                       Dark                       |
| :------------------------------------------------: | :----------------------------------------------: |
| ![Light theme](public/previews/preview-light.webp) | ![Dark theme](public/previews/preview-dark.webp) |

## Features

- Notion-powered articles, notes, galleries, and collections
- Responsive layouts with light and dark themes
- Automatic table of contents and reading progress
- Syntax-highlighted code with copy controls
- Responsive cover art and build-time image placeholders
- Static HTML, readable URLs, and social metadata
- [RSS feed](https://erry.dev/feed.xml)

## Publishing

Each deployment reads the public Notion pages and builds the site into `out/`. Redeploy after publishing, editing, or unpublishing a page in Notion. Articles, RSS, project tools, and the 404 page are served as static files.

Run `pnpm build` and then `pnpm start` to preview the same files locally.

## Projects

- [NYU Academic Calendar Subscriber](https://erry.dev/projects/nyu-academic-calendar) — Google Calendar and iCal subscriptions
- [NYU Unoccupied Space Finder](https://erry.dev/projects/nyu-space) — colored room schedules with building, weekday, and time filters
- [Metasearch](https://search.jerrykjia.com) — a customizable search engine aggregator

## Built With

TypeScript · Next.js · React · Tailwind CSS · react-notion-x · Shiki · ArkType

## Acknowledgements

- Notion rendering builds on [nextjs-notion-starter-kit](https://github.com/transitive-bullshit/nextjs-notion-starter-kit) and [react-notion-x](https://github.com/NotionX/react-notion-x).
- Chair icons by [ultimatearm](https://www.flaticon.com/free-icons/chair), sunset and search icons by [Freepik](https://www.flaticon.com/authors/freepik), and calendar icons by [DinosoftLabs](https://www.flaticon.com/free-icons/calendar).
- Some cover images come from [Unsplash](https://unsplash.com/).
