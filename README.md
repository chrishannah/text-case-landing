# Text Case

Static website for [textcase.app](https://textcase.app/). Serve this directory as the web root. All assets are local. There are no package installs or build steps.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:8080/) and check the pages on a phone and desktop before publishing.

## What lives where

- `index.html` presents the apps, three browser conversions, an interactive list example, downloadable flows, the theme gallery and film.
- `features/index.html` includes the full catalogue of 77 examples from TextCaseCore. The examples are static so they can be searched and read without a web service. Refresh the titles, groups, outputs and totals together whenever the released catalogue changes.
- `help/`, `release-notes/` and `press/` hold support, version history and press resources.
- `themes.css` and `theme.js` implement all four palettes, system appearance and local preferences. `styles.css` and `script.js` handle layout, navigation, the demos, full-screen screenshots and playback.
- `assets/studio/` contains the campaign renders, optimised captures, social preview, fonts, licences and captioned film. The browser loads the video on request. Keep the YouTube fallback in sync with the movie.
- `downloads/text-case-media.zip` is the current press kit. Keep the earlier versioned downloads available for existing links. The three starter flows are importable copies from Text Case.

## Release checks

Use synthetic text and confirm each feature is in the public release on the relevant platform. Test both product links, every device panel, the four light and dark themes, the comparison and cleanup examples, keyboard navigation, format searches, the press downloads and the film including captions. Check the Apple Intelligence requirements and keep the purchase wording aligned with the store listings. Update `sitemap.xml` for new routes and keep canonical and social URLs under textcase.app.
