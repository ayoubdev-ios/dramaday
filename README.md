# DramaDay website

The website of **DramaDay**, a free iPhone app to discover Korean and Japanese dramas, trending movies and series.

| Page | Address |
| --- | --- |
| Home | https://ayoubdev-ios.github.io/dramaday/ |
| Support | https://ayoubdev-ios.github.io/dramaday/support/ |
| Privacy Policy | https://ayoubdev-ios.github.io/dramaday/privacy-policy/ |

## How it is made

Plain HTML, CSS and JavaScript. There is nothing to build and nothing to install: GitHub Pages serves these files as they are.

- No cookies, no analytics, no trackers.
- No outside fonts or scripts. The pages load nothing from other websites.
- The phone on the home page is a small demo written for this site. It uses sample titles and drawn artwork, and it saves nothing.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The home page |
| `support/index.html` | Questions and answers, and how to contact us |
| `privacy-policy/index.html` | The privacy policy, the same text as in the app |
| `404.html` | The page for a wrong address |
| `assets/site.css` | The look of all pages |
| `assets/site.js` | Small behaviours: calendar, search in the answers, pause button |
| `assets/demo.js` | The phone demo |
| `assets/i18n.js` | The words of the demo in 14 languages, taken from the app |

## When the app is in the App Store

Open `assets/site.js` and put the App Store link in the first setting:

```js
var APP_STORE_URL = 'https://apps.apple.com/app/id6851658505';
```

Every "Coming soon" label then becomes a download button.

## Credits

Information about titles, images and cast comes from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB. Cinema locations come from OpenStreetMap, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

© Ayoub EL-AZZAOUY. Apple, iPhone, iPad and App Store are trademarks of Apple Inc.
