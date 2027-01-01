/* DramaDay website: the little phone you can tap on the main page.
   It is a drawing of the app, not the app: sample titles, sample artwork, nothing saved, nothing sent.
   The words come from the app's own translation files (see tools/build.mjs). */
(function (root) {
  'use strict';

  var I18N = root.DRAMADAY_I18N || { languages: [], strings: {} };

  /* Sample titles made up for this demo. The app shows real ones. */
  var TITLES = [
    { id: 'moon', name: 'Moonlight Over Mapo', kind: 'tv', from: 'k', year: 2026, rating: 8.4 },
    { id: 'noodle', name: 'The Midnight Noodle Shop', kind: 'tv', from: 'j', year: 2026, rating: 8.6 },
    { id: 'blossom', name: 'Spring Comes Twice', kind: 'tv', from: 'k', year: 2025, rating: 8.1 },
    { id: 'train', name: 'Last Train from Shibuya', kind: 'tv', from: 'j', year: 2025, rating: 7.9 },
    { id: 'rain', name: 'Blue Hour, Seoul', kind: 'tv', from: 'k', year: 2024, rating: 8.3 },
    { id: 'umbrella', name: 'Kyoto in the Rain', kind: 'tv', from: 'j', year: 2026, rating: 8.2 },
    { id: 'lantern', name: 'Lantern Street', kind: 'tv', from: 'k', year: 2024, rating: 8.0 },
    { id: 'cranes', name: 'Paper Cranes', kind: 'movie', from: 'j', year: 2025, rating: 7.8 },
    { id: 'harbor', name: 'A Quiet Harbor', kind: 'movie', from: 'k', year: 2026, rating: 7.6 },
    { id: 'firefly', name: 'Firefly Summer', kind: 'movie', from: 'j', year: 2024, rating: 7.7 },
  ];
  var SLIDES = ['moon', 'noodle', 'blossom'];
  var KOREAN_ROW = ['moon', 'blossom', 'rain', 'lantern'];

  /* Sample cinemas: east and south of "you", in kilometres. */
  var CINEMAS = [
    { name: 'Lumen Cinema', km: 0.8, dx: 0.6, dy: -0.5 },
    { name: 'Riverside Screens', km: 2.4, dx: -2.0, dy: 1.3 },
    { name: 'Star Palace', km: 4.1, dx: 3.2, dy: 2.6 },
    { name: 'Old Town Cinema', km: 7.5, dx: -5.6, dy: -5.0 },
    { name: 'Grand Picture House', km: 9.2, dx: 8.4, dy: -3.7 },
    { name: 'Harbor Drive-In', km: 18.3, dx: -14.0, dy: 11.8 },
    { name: 'Northgate Cinema', km: 22.6, dx: 15.5, dy: -16.4 },
  ];
  var RADII = [5, 10, 25];
  var MAP = { cx: 130, cy: 84, r: 62 };

  /* Real films, real years: the same kind of question the app asks. */
  var QUIZ = [
    { title: 'Parasite', year: 2019, options: [2016, 2019, 2021, 2013] },
    { title: 'Spirited Away', year: 2001, options: [1997, 2004, 2001, 2008] },
    { title: 'Train to Busan', year: 2016, options: [2016, 2012, 2019, 2014] },
    { title: 'Oldboy', year: 2003, options: [2006, 1999, 2010, 2003] },
    { title: 'My Neighbor Totoro', year: 1988, options: [1992, 1988, 1984, 1996] },
  ];

  var TAB_ICONS = { home: 'today', search: 'search', cinemas: 'location', quiz: 'help', favorites: 'heart', settings: 'settings' };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function makeT(lang) {
    var all = I18N.strings || {};
    var dict = all[lang] || {};
    var en = all.en || {};
    return function (key, vars) {
      var text = dict[key];
      if (text == null) text = en[key];
      if (text == null) text = key;
      if (vars) {
        for (var name in vars) text = text.split('{' + name + '}').join(vars[name]);
      }
      return text;
    };
  }

  function langInfo(code) {
    var list = I18N.languages || [];
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i];
    return { code: 'en', name: 'English', rtl: false };
  }

  function byId(id) {
    for (var i = 0; i < TITLES.length; i++) if (TITLES[i].id === id) return TITLES[i];
    return TITLES[0];
  }

  function icon(name, extra) {
    return (
      '<svg class="ico' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>'
    );
  }

  function art(id) {
    return (
      '<svg class="d-art" viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><use href="#art-' + id + '"/></svg>'
    );
  }

  function meta(item) {
    return '<span>' + item.year + '</span><span>' + icon('star', 'ico--fill') + item.rating.toFixed(1) + '</span>';
  }

  function badge(item, t) {
    if (item.kind !== 'tv') return '';
    return item.from === 'j'
      ? '<span class="d-badge d-badge--j">' + esc(t('home.jdramaBadge')) + '</span>'
      : '<span class="d-badge">' + esc(t('home.kdramaBadge')) + '</span>';
  }

  function favButton(item, state, cls, key) {
    var on = state.favs.indexOf(item.id) !== -1;
    return (
      '<button type="button" class="' + cls + '" data-act="fav" data-v="' + item.id + '" data-k="' + key + '" aria-pressed="' + on + '" aria-label="' +
      esc(state.tFav + ': ' + item.name) + '">' + icon('heart') + '</button>'
    );
  }

  function card(item, state, withHeart) {
    return (
      '<div class="d-card">' +
      '<button type="button" class="d-card__open" data-act="open" data-v="' + item.id + '" data-k="open-' + item.id + '">' +
      '<span class="d-card__art">' + art(item.id) + '</span>' +
      '<span class="d-card__t">' + esc(item.name) + '</span>' +
      '<span class="d-card__m">' + meta(item) + '</span>' +
      '</button>' +
      (withHeart ? favButton(item, state, 'd-card__fav', 'favc-' + item.id) : '') +
      '</div>'
    );
  }

  function head(title, sub) {
    return '<div class="d-row__head"><strong>' + esc(title) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>';
  }

  /* ---------- Screens ---------- */

  var views = {};

  views.home = function (state, t) {
    var current = byId(SLIDES[state.slide]);
    var slides = SLIDES.map(function (id, i) {
      var item = byId(id);
      return (
        '<div class="d-slide' + (i === state.slide ? ' is-active' : '') + '">' + art(id) +
        '<div class="d-slide__body">' + badge(item, t) +
        '<strong class="d-slide__title">' + esc(item.name) + '</strong>' +
        '<span class="d-meta">' + item.year + ' ' + icon('star', 'ico--fill') + ' ' + item.rating.toFixed(1) + '</span>' +
        '<button type="button" class="d-pill" data-act="open" data-v="' + id + '" data-k="hero-' + id + '">' + icon('play', 'ico--fill') + esc(t('home.viewDetails')) + '</button>' +
        '</div></div>'
      );
    }).join('');
    var dots = SLIDES.map(function (id, i) {
      return (
        '<button type="button" data-act="slide" data-v="' + i + '" data-k="dot-' + i + '" aria-current="' + (i === state.slide) +
        '" aria-label="' + esc(byId(id).name) + '"></button>'
      );
    }).join('');
    return (
      '<div class="d-home">' +
      '<div class="d-brand" aria-hidden="true"><span class="wordmark"><span>D</span><span>R</span><span>A</span><span>M</span><span>A</span><span>D</span><span>A</span><span>Y</span></span></div>' +
      '<div class="d-hero">' + slides + favButton(current, state, 'd-round d-round--end', 'fav-hero') + '<div class="d-dots">' + dots + '</div></div>' +
      head(t('home.kdramas'), t('home.kdramasSub')) +
      '<div class="d-cards">' + KOREAN_ROW.map(function (id) { return card(byId(id), state, false); }).join('') + '</div>' +
      '</div>'
    );
  };

  views.details = function (state, t) {
    var item = byId(state.detail);
    var on = state.favs.indexOf(item.id) !== -1;
    var full = Math.round(item.rating / 2);
    var stars = '';
    for (var i = 1; i <= 5; i++) stars += icon('star', 'ico--fill' + (i > full ? ' is-off' : ''));
    var kind = item.kind === 'tv' ? t('details.seasons', { n: 2 }) : t('common.movie');
    return (
      '<div class="d-details">' +
      '<div class="d-backdrop">' + art(item.id) +
      '<button type="button" class="d-round d-round--start" data-act="back" data-k="back" aria-label="Back">' + icon('back') + '</button>' +
      favButton(item, state, 'd-round d-round--end', 'fav-top') +
      '</div>' +
      '<div class="d-dhead"><span class="d-dposter">' + art(item.id) + '</span>' +
      '<div class="d-dinfo">' + badge(item, t) + '<strong class="d-dtitle">' + esc(item.name) + '</strong>' +
      '<span class="d-meta">' + item.year + ' · ' + esc(kind) + '</span></div></div>' +
      '<div class="d-body">' +
      '<div class="d-rating"><span>' + stars + '</span><b>' + item.rating.toFixed(1) + '</b></div>' +
      '<button type="button" class="d-btn" data-act="trailer" data-k="trailer">' + icon('play', 'ico--fill') + esc(t('details.watchTrailer')) + '</button>' +
      '<button type="button" class="d-btn d-btn--ghost" data-act="fav" data-v="' + item.id + '" data-k="fav-btn" aria-pressed="' + on + '">' +
      icon('heart') + esc(t(on ? 'details.removeFavorite' : 'details.addFavorite')) + '</button>' +
      '</div>' +
      head(t('details.overview')) +
      '<p class="d-text" style="padding-inline:calc(14 * var(--u))" lang="en" dir="ltr">A sample title made for this demo. In the app, this page shows the real story, cast, rating and trailer.</p>' +
      '</div>'
    );
  };

  function results(state, t) {
    var query = state.query.trim().toLowerCase();
    var list = TITLES.filter(function (item) {
      return item.kind === state.kind && (!query || item.name.toLowerCase().indexOf(query) !== -1);
    }).slice(0, 6);
    if (!list.length) return '<p class="d-empty">' + icon('search') + '<strong>' + esc(t('common.noResults')) + '</strong></p>';
    return list.map(function (item) { return card(item, state, false); }).join('');
  }

  views.search = function (state, t) {
    return (
      '<div class="d-page">' +
      '<h3 class="d-h">' + esc(t('tabs.search')) + '</h3>' +
      '<label class="d-field">' + icon('search') + '<span class="d-field__in"><input type="search" data-k="q" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="' +
      esc(state.query) + '" placeholder="' + esc(t('search.placeholder')) + '" aria-label="' + esc(t('search.placeholder')) + '"></span></label>' +
      '<div class="d-chips">' +
      '<button type="button" class="d-chip" data-act="kind" data-v="movie" data-k="kind-movie" aria-pressed="' + (state.kind === 'movie') + '">' + esc(t('search.movies')) + '</button>' +
      '<button type="button" class="d-chip" data-act="kind" data-v="tv" data-k="kind-tv" aria-pressed="' + (state.kind === 'tv') + '">' + esc(t('search.series')) + '</button>' +
      '</div>' +
      head(t(state.kind === 'tv' ? 'search.kjSeries' : 'search.kjMovies')) +
      '<div class="d-grid" data-results>' + results(state, t) + '</div>' +
      '</div>'
    );
  };

  function inRadius(state) {
    return CINEMAS.filter(function (c) { return c.km <= state.radius; });
  }

  function pinAt(c, radius) {
    var k = (MAP.r / 10) * (10 / radius);
    return 'translate(' + (MAP.cx + c.dx * k).toFixed(1) + 'px,' + (MAP.cy + c.dy * k).toFixed(1) + 'px)';
  }

  function cinemaList(state, t) {
    return inRadius(state).map(function (c, i) {
      return (
        '<li class="d-cine"><span class="d-cine__ico">' + icon('film') + '</span>' +
        '<span class="d-cine__txt"><strong>' + esc(c.name) + '</strong><span>' + c.km.toFixed(1) + ' km</span></span>' +
        '<button type="button" class="d-go" data-act="directions" data-k="go-' + i + '" aria-label="' + esc(t('cinemas.directions') + ': ' + c.name) + '">' + icon('navigate') + '</button></li>'
      );
    }).join('');
  }

  views.cinemas = function (state, t) {
    var pins = CINEMAS.map(function (c, i) {
      return (
        '<g class="d-pin' + (c.km > state.radius ? ' is-out' : '') + '" data-pin="' + i + '" style="transform:' + pinAt(c, state.radius) + '">' +
        '<path d="M0 0c-5.4-6.6-8.2-10.7-8.2-14.4a8.2 8.2 0 1 1 16.4 0C8.2-10.7 5.400-6.6 0 0z" fill="url(#dm-pin)" stroke="#fff" stroke-width="1.2"/>' +
        '<circle cy="-14.4" r="2.9" fill="#fff"/></g>'
      );
    }).join('');
    return (
      '<div class="d-page">' +
      '<h3 class="d-h">' + esc(t('cinemas.title')) + '</h3>' +
      '<span class="d-sub">' + esc(t('cinemas.subtitle')) + '</span>' +
      '<div class="d-map"><svg viewBox="0 0 260 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<defs><pattern id="dm-streets" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#170b45"/>' +
      '<path d="M0 23h46M23 0v46" stroke="#2a1868" stroke-width="5"/><path d="M0 .5h46M.5 0v46" stroke="#22125a" stroke-width="1.5"/></pattern>' +
      '<linearGradient id="dm-pin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4fa8"/><stop offset="1" stop-color="#951bf5"/></linearGradient></defs>' +
      '<g class="d-map__zoom" data-zoom style="transform:scale(' + (10 / state.radius) + ')">' +
      '<rect x="-700" y="-600" width="1660" height="1370" fill="url(#dm-streets)"/>' +
      '<path d="M-700 250C-300 170-120 120 40 128s210 70 380 20 330-190 540-210" fill="none" stroke="#1c2f86" stroke-width="20" stroke-linecap="round" opacity=".85"/>' +
      '<rect x="168" y="-6" width="58" height="44" rx="10" fill="#0f4a46" opacity=".7"/><rect x="-40" y="-70" width="70" height="50" rx="10" fill="#0f4a46" opacity=".7"/>' +
      '<path d="M-700 -260 960 500" stroke="#33207a" stroke-width="7"/></g>' +
      '<circle cx="130" cy="84" r="62" fill="rgba(255,79,168,.1)" stroke="#ff4fa8" stroke-width="1.5" stroke-dasharray="5 5"/>' +
      pins +
      '<circle class="d-map__me" cx="130" cy="84" r="7" fill="#ff4fa8"/><circle cx="130" cy="84" r="6" fill="#fff"/><circle cx="130" cy="84" r="3.6" fill="#db0f93"/>' +
      '</svg></div>' +
      '<div class="d-chips">' +
      RADII.map(function (r) {
        return '<button type="button" class="d-chip" data-act="radius" data-v="' + r + '" data-k="r-' + r + '" aria-pressed="' + (r === state.radius) + '"><span dir="ltr">' + r + ' km</span></button>';
      }).join('') +
      '<span class="d-count" data-count>' + esc(t('cinemas.count', { n: inRadius(state).length, km: state.radius })) + '</span>' +
      '</div>' +
      '<ul class="d-list" data-list>' + cinemaList(state, t) + '</ul>' +
      '<p class="d-credit">' + esc(t('cinemas.source')) + '</p>' +
      '</div>'
    );
  };

  function rankKey(score, total) {
    /* Same steps as the app (src/quiz/buildQuiz.ts). */
    var pct = total ? score / total : 0;
    if (pct >= 0.93) return 'quiz.rank.legend';
    if (pct >= 0.75) return 'quiz.rank.critic';
    if (pct >= 0.55) return 'quiz.rank.buff';
    if (pct >= 0.3) return 'quiz.rank.fan';
    return 'quiz.rank.rookie';
  }

  views.quiz = function (state, t) {
    var quiz = state.quiz;
    var total = QUIZ.length;
    if (quiz.step === 'start') {
      return (
        '<div class="d-page d-quiz d-quiz--center">' +
        '<span class="d-bubble">' + icon('help') + '</span>' +
        '<h3 class="d-h">' + esc(t('quiz.title')) + '</h3>' +
        '<span class="d-sub">' + esc(t('quiz.subtitle')) + '</span>' +
        '<ul class="d-facts">' +
        '<li>' + icon('list') + '<span><strong>' + esc(t('quiz.questionsTitle', { n: total })) + '</strong></span></li>' +
        '<li>' + icon('time') + '<span><strong>' + esc(t('quiz.noLimitTitle')) + '</strong>' + esc(t('quiz.noLimitBody')) + '</span></li>' +
        '</ul>' +
        (state.best != null ? '<span class="d-sub">' + esc(t('quiz.best', { n: state.best + '/' + total })) + '</span>' : '') +
        '<button type="button" class="d-btn" data-act="quiz-start" data-k="quiz-go">' + icon('play', 'ico--fill') + esc(t('quiz.start')) + '</button>' +
        '</div>'
      );
    }
    if (quiz.step === 'done') {
      return (
        '<div class="d-page d-quiz d-quiz--center">' +
        '<span class="d-bubble">' + icon('trophy') + '</span>' +
        '<span class="d-sub">' + esc(t('quiz.yourScore')) + '</span>' +
        '<strong class="d-score grad">' + quiz.score + '/' + total + '</strong>' +
        '<strong class="d-rank">' + esc(t(rankKey(quiz.score, total))) + '</strong>' +
        '<span class="d-sub">' + esc(t('quiz.best', { n: state.best + '/' + total })) + '</span>' +
        '<button type="button" class="d-btn" data-act="quiz-start" data-k="quiz-go">' + icon('refresh') + esc(t('quiz.playAgain')) + '</button>' +
        '</div>'
      );
    }
    var q = QUIZ[quiz.i];
    var done = quiz.picked != null;
    var options = q.options.map(function (year, i) {
      var cls = 'd-opt';
      var mark = '';
      if (done && year === q.year) { cls += ' is-right'; mark = icon('check'); }
      else if (done && year === quiz.picked) { cls += ' is-wrong'; mark = icon('close'); }
      return (
        '<button type="button" class="' + cls + '" data-act="quiz-pick" data-v="' + year + '" data-k="opt-' + i + '"' + (done ? ' aria-disabled="true"' : '') + '>' +
        '<span>' + year + '</span>' + mark + '</button>'
      );
    }).join('');
    return (
      '<div class="d-page d-quiz">' +
      '<div class="d-qhead"><strong>' + esc(t('quiz.title')) + '</strong><span>' + esc(t('quiz.question', { i: quiz.i + 1, n: total })) + '</span></div>' +
      '<div class="d-bar"><i style="width:' + ((quiz.i + (done ? 1 : 0)) / total) * 100 + '%"></i></div>' +
      '<div class="d-slate" lang="en"><small>TITLE</small><strong>' + esc(q.title) + '</strong></div>' +
      '<p class="d-q">' + esc(t('quiz.q.year', { title: q.title })) + '</p>' +
      '<div class="d-opts">' + options + '</div>' +
      '<button type="button" class="d-btn" data-act="quiz-next" data-k="next"' + (done ? '' : ' disabled') + '>' +
      esc(t(quiz.i === total - 1 ? 'quiz.finish' : 'quiz.next')) + '</button>' +
      '</div>'
    );
  };

  views.favorites = function (state, t) {
    var list = TITLES.filter(function (item) { return state.favs.indexOf(item.id) !== -1; }).slice(0, 6);
    return (
      '<div class="d-page">' +
      '<h3 class="d-h">' + esc(t('favorites.title')) + '</h3>' +
      '<div class="d-grid" style="margin-top:calc(12 * var(--u))">' +
      (list.length
        ? list.map(function (item) { return card(item, state, true); }).join('')
        : '<p class="d-empty">' + icon('heart') + '<strong>' + esc(t('favorites.empty')) + '</strong>' + esc(t('favorites.emptyBody')) + '</p>') +
      '</div></div>'
    );
  };

  views.settings = function (state, t) {
    var base = state.base || '';
    return (
      '<div class="d-page">' +
      '<h3 class="d-h">' + esc(t('settings.title')) + '</h3>' +
      '<div class="d-group"><span class="d-label">' + esc(t('settings.language')) + '</span>' +
      '<button type="button" class="d-rowbtn" data-act="langs" data-k="langs">' + icon('globe') + '<span>' + esc(t('settings.language')) + '</span><em lang="' + state.lang + '">' +
      esc(langInfo(state.lang).name) + '</em>' + icon('chev', 'd-chev') + '</button></div>' +
      '<div class="d-group"><span class="d-label">' + esc(t('settings.data')) + '</span>' +
      '<button type="button" class="d-rowbtn" data-act="clear-favs" data-k="clear">' + icon('trash') + '<span>' + esc(t('settings.clearFavorites')) + '</span></button>' +
      '<button type="button" class="d-rowbtn" data-act="reset-quiz" data-k="reset">' + icon('refresh') + '<span>' + esc(t('settings.resetQuiz')) + '</span></button></div>' +
      '<div class="d-group"><span class="d-label">' + esc(t('settings.legal')) + '</span>' +
      '<a class="d-rowbtn" href="' + base + 'privacy-policy/" data-k="privacy">' + icon('shield') + '<span>' + esc(t('settings.privacy')) + '</span>' + icon('chev', 'd-chev') + '</a>' +
      '<a class="d-rowbtn" href="' + base + 'support/" data-k="contact">' + icon('mail') + '<span>' + esc(t('settings.contact')) + '</span>' + icon('chev', 'd-chev') + '</a></div>' +
      '</div>'
    );
  };

  views.languages = function (state, t) {
    return (
      '<div class="d-page">' +
      '<button type="button" class="d-back" data-act="back" data-k="back">' + icon('back') + esc(t('settings.chooseLanguage')) + '</button>' +
      '<div class="d-langs">' +
      (I18N.languages || []).map(function (l) {
        var on = l.code === state.lang;
        return (
          '<button type="button" data-act="lang" data-v="' + l.code + '" data-k="lang-' + l.code + '" lang="' + l.code + '" dir="' + (l.rtl ? 'rtl' : 'ltr') +
          '" aria-pressed="' + on + '"><span>' + esc(l.name) + '</span>' + (on ? icon('check') : '') + '</button>'
        );
      }).join('') +
      '</div></div>'
    );
  };

  function defaultState() {
    return {
      tab: 'home',
      view: 'home',
      lang: 'en',
      favs: ['moon', 'noodle', 'cranes'],
      slide: 0,
      detail: null,
      query: '',
      kind: 'tv',
      radius: 10,
      quiz: { step: 'start', i: 0, score: 0, picked: null },
      best: null,
      base: '',
      tFav: 'Favorite',
    };
  }

  /* ---------- Controller ---------- */

  function mount(phone, isPaused) {
    var view = phone.querySelector('.demo__view');
    var toastEl = phone.querySelector('.demo__toast');
    var tabList = phone.querySelector('.demo__tabs');
    var tabs = Array.prototype.slice.call(tabList.querySelectorAll('[role="tab"]'));
    var state = defaultState();
    var t = makeT(state.lang);
    var langListeners = [];
    var reduced = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hovering = false;
    var visible = true;
    var lastView = null;
    var toastTimer = 0;

    function paint(focusKey) {
      var active = document.activeElement;
      var hadFocus = active && view.contains(active);
      var key = focusKey || (hadFocus ? active.getAttribute('data-k') : null);
      var info = langInfo(state.lang);
      t = makeT(state.lang);
      state.tFav = t('tabs.favorites');
      view.classList.toggle('is-same', lastView === state.view);
      lastView = state.view;
      view.setAttribute('lang', state.lang);
      view.setAttribute('dir', info.rtl ? 'rtl' : 'ltr');
      view.setAttribute('aria-labelledby', 'demo-tab-' + state.tab);
      view.innerHTML = views[state.view](state, t);
      tabList.setAttribute('lang', state.lang);
      tabList.setAttribute('dir', info.rtl ? 'rtl' : 'ltr');
      tabs.forEach(function (button) {
        var name = button.getAttribute('data-v');
        var on = name === state.tab;
        button.setAttribute('aria-selected', on ? 'true' : 'false');
        button.tabIndex = on ? 0 : -1;
        button.querySelector('span').textContent = t('tabs.' + name);
      });
      if (hadFocus || focusKey) {
        var target = key ? view.querySelector('[data-k="' + key + '"]') : null;
        (target || view).focus({ preventScroll: true });
      }
    }

    function toast(message) {
      toastEl.textContent = message;
      toastEl.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-on');
      }, 2800);
    }

    function setTab(name, focusTab) {
      if (!views[name]) return;
      state.tab = name;
      state.view = name;
      state.detail = null;
      paint();
      if (focusTab) {
        tabs.forEach(function (button) {
          if (button.getAttribute('data-v') === name) button.focus({ preventScroll: true });
        });
      }
    }

    function setLang(code) {
      if (!(I18N.strings || {})[code]) return;
      state.lang = code;
      paint();
      langListeners.forEach(function (fn) { fn(code); });
    }

    function setSlide(index) {
      state.slide = (index + SLIDES.length) % SLIDES.length;
      var slides = view.querySelectorAll('.d-slide');
      if (!slides.length) return;
      Array.prototype.forEach.call(slides, function (el, i) { el.classList.toggle('is-active', i === state.slide); });
      Array.prototype.forEach.call(view.querySelectorAll('.d-dots button'), function (el, i) {
        el.setAttribute('aria-current', i === state.slide ? 'true' : 'false');
      });
      var heart = view.querySelector('.d-hero > [data-act="fav"]');
      var item = byId(SLIDES[state.slide]);
      if (heart) {
        heart.setAttribute('data-v', item.id);
        heart.setAttribute('aria-pressed', state.favs.indexOf(item.id) !== -1 ? 'true' : 'false');
        heart.setAttribute('aria-label', state.tFav + ': ' + item.name);
      }
    }

    function setRadius(radius) {
      state.radius = radius;
      var zoom = view.querySelector('[data-zoom]');
      if (!zoom) return paint();
      zoom.style.transform = 'scale(' + 10 / radius + ')';
      Array.prototype.forEach.call(view.querySelectorAll('[data-pin]'), function (el) {
        var c = CINEMAS[+el.getAttribute('data-pin')];
        el.style.transform = pinAt(c, radius);
        el.classList.toggle('is-out', c.km > radius);
      });
      Array.prototype.forEach.call(view.querySelectorAll('[data-act="radius"]'), function (el) {
        el.setAttribute('aria-pressed', +el.getAttribute('data-v') === radius ? 'true' : 'false');
      });
      view.querySelector('[data-count]').textContent = t('cinemas.count', { n: inRadius(state).length, km: radius });
      view.querySelector('[data-list]').innerHTML = cinemaList(state, t);
    }

    function toggleFav(id) {
      var at = state.favs.indexOf(id);
      if (at === -1) state.favs.push(id);
      else state.favs.splice(at, 1);
    }

    phone.addEventListener('click', function (event) {
      var el = event.target.closest('[data-act]');
      if (!el || !phone.contains(el)) return;
      var act = el.getAttribute('data-act');
      var value = el.getAttribute('data-v');
      var quiz = state.quiz;
      switch (act) {
        case 'tab':
          setTab(value);
          break;
        case 'open':
          state.detail = value;
          state.view = 'details';
          paint('back');
          break;
        case 'back':
          if (state.view === 'languages') {
            state.view = 'settings';
            paint('langs');
          } else {
            var opened = state.detail;
            state.view = state.tab;
            state.detail = null;
            paint(state.tab === 'home' && SLIDES[state.slide] === opened ? 'hero-' + opened : 'open-' + opened);
          }
          break;
        case 'fav':
          toggleFav(value);
          paint(state.view === 'favorites' ? 'none' : null);
          break;
        case 'slide':
          setSlide(+value);
          break;
        case 'kind':
          state.kind = value;
          paint();
          break;
        case 'radius':
          setRadius(+value);
          break;
        case 'trailer':
          toast('In the app, the trailer plays from YouTube.');
          break;
        case 'directions':
          toast('In the app, this opens directions in Apple Maps.');
          break;
        case 'quiz-start':
          state.quiz = { step: 'play', i: 0, score: 0, picked: null };
          paint('opt-0');
          break;
        case 'quiz-pick':
          if (quiz.picked != null) break;
          quiz.picked = +value;
          if (quiz.picked === QUIZ[quiz.i].year) quiz.score += 1;
          paint('next');
          break;
        case 'quiz-next':
          if (quiz.picked == null) break;
          if (quiz.i < QUIZ.length - 1) {
            quiz.i += 1;
            quiz.picked = null;
            paint('opt-0');
          } else {
            quiz.step = 'done';
            state.best = Math.max(state.best == null ? 0 : state.best, quiz.score);
            paint('quiz-go');
          }
          break;
        case 'langs':
          state.view = 'languages';
          paint('lang-' + state.lang);
          break;
        case 'lang':
          state.view = 'settings';
          state.lang = value;
          paint('langs');
          langListeners.forEach(function (fn) { fn(value); });
          break;
        case 'clear-favs':
          state.favs = [];
          toast(t('favorites.empty'));
          break;
        case 'reset-quiz':
          state.best = null;
          state.quiz = { step: 'start', i: 0, score: 0, picked: null };
          toast(t('settings.resetQuiz') + ' ✓');
          break;
      }
    });

    view.addEventListener('input', function (event) {
      if (event.target.getAttribute('data-k') !== 'q') return;
      state.query = event.target.value;
      var box = view.querySelector('[data-results]');
      if (box) box.innerHTML = results(state, t);
    });

    /* Arrow keys move between the tabs, as in any tab bar. */
    tabList.addEventListener('keydown', function (event) {
      var at = tabs.indexOf(document.activeElement);
      if (at === -1) return;
      var rtl = tabList.getAttribute('dir') === 'rtl';
      var next = -1;
      if (event.key === 'ArrowRight') next = at + (rtl ? -1 : 1);
      else if (event.key === 'ArrowLeft') next = at + (rtl ? 1 : -1);
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next === -1) return;
      event.preventDefault();
      next = (next + tabs.length) % tabs.length;
      setTab(tabs[next].getAttribute('data-v'), true);
    });

    phone.addEventListener('pointerenter', function () { hovering = true; });
    phone.addEventListener('pointerleave', function () { hovering = false; });

    if ('IntersectionObserver' in root) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }).observe(phone);
    }

    if (!reduced) {
      setInterval(function () {
        if (state.view !== 'home' || hovering || !visible || document.hidden) return;
        if (isPaused && isPaused()) return;
        if (phone.contains(document.activeElement)) return;
        setSlide(state.slide + 1);
      }, 4200);
    }

    phone.classList.add('is-live');
    paint();

    return {
      setTab: setTab,
      setLang: setLang,
      open: function (id) {
        state.tab = 'home';
        state.detail = id;
        state.view = 'details';
        paint('back');
      },
      getLang: function () { return state.lang; },
      onLang: function (fn) { langListeners.push(fn); },
      element: phone,
    };
  }

  root.DramaDayDemo = {
    TAB_ICONS: TAB_ICONS,
    views: views,
    defaultState: defaultState,
    makeT: makeT,
    mount: mount,
  };
})(typeof window !== 'undefined' ? window : globalThis);
