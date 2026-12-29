# Binder

A diary for films, TV, books, comics, games and albums, where everything you log becomes a 3D trading card with your rating and review on the back.

Live at https://steelpaladin.github.io/binder/

Plain HTML, CSS and JavaScript with no build step. Pushing to `main` updates the site.

- `cards.js` draws every card face on a canvas
- `stage.js` renders the 3D card and foil with three.js
- `app.js` runs the collection, watchlist, search, sharing, haptics and tilt
- `catalogue.json` holds the built-in titles, made by `tools/build_catalogue.py`
- `sw.js` keeps the app working offline

Collections are stored in each person's own browser. There are no accounts yet.

## Live search and artwork

`worker/` is a small Cloudflare Worker that holds the API keys and talks to TMDB, IGDB, Open Library, Deezer and Wikidata. Concerts are an artist plus your own date and venue; festivals get a card per year. Cloudflare builds it from this repo using `wrangler.jsonc`, and serves the site from the same address. Its secrets, `TMDB_TOKEN`, `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET`, are set in the Cloudflare dashboard and never stored here. `config.js` holds its address; leave that empty to run on the built-in titles alone.

Run `npm test` in `worker/` to check it.

## Data

Rarity uses public popularity snapshots: IMDb votes via [vega-datasets](https://github.com/vega/vega-datasets) (films) and [TidyTuesday](https://github.com/rfordatascience/tidytuesday) (TV), Goodreads ratings via [goodbooks-10k](https://github.com/zygmuntz/goodbooks-10k) (books and comics), Steam owners via TidyTuesday (games), and Spotify popularity with Rolling Stone 500 ranks via TidyTuesday (albums). Check each source's terms before any commercial use.

Card art is generated and is not taken from any poster, cover or sleeve.
