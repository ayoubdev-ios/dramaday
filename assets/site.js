/* DramaDay website: small helpers shared by all pages.
   Nothing here saves anything on the visitor's device or sends anything anywhere. */
(function () {
  'use strict';

  /* When the app is live, put its App Store link here (https://apps.apple.com/app/id6851658505).
     Every "Coming soon" label on the site then turns into a download button. */
  var APP_STORE_URL = '';

  var doc = document;
  var html = doc.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I18N = window.DRAMADAY_I18N || {};

  function all(selector, scope) {
    return Array.prototype.slice.call((scope || doc).querySelectorAll(selector));
  }

  function motionOff() {
    return reduced || html.classList.contains('motion-off');
  }

  /* ---------- App Store button ---------- */

  if (APP_STORE_URL) {
    all('[data-store]').forEach(function (label) {
      var link = doc.createElement('a');
      link.className = label.className;
      link.href = APP_STORE_URL;
      link.innerHTML = label.innerHTML;
      var small = link.querySelector('small');
      if (small) small.textContent = 'Download on the';
      label.parentNode.replaceChild(link, label);
    });
    all('[data-soon]').forEach(function (el) {
      el.textContent = el.getAttribute('data-soon');
    });
  }

  /* ---------- Year in the footer ---------- */

  all('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Today's page on the tear-off calendar ---------- */

  var cal = doc.querySelector('[data-cal]');
  if (cal) {
    var now = new Date();
    var format = function (date, locale, options) {
      try {
        return new Intl.DateTimeFormat(locale, options).format(date);
      } catch (error) {
        return '';
      }
    };
    var fill = function (scope, date) {
      scope.querySelector('[data-cal-month]').textContent = format(date, 'en-US', { month: 'short' }) + ' ' + date.getFullYear();
      scope.querySelector('[data-cal-day]').textContent = date.getDate();
      scope.querySelector('[data-cal-week]').textContent = format(date, 'en-US', { weekday: 'long' });
      var ko = scope.querySelector('[data-cal-ko]');
      var ja = scope.querySelector('[data-cal-ja]');
      if (ko) ko.textContent = format(date, 'ko-KR', { weekday: 'long' });
      if (ja) ja.textContent = format(date, 'ja-JP', { weekday: 'long' });
    };
    fill(cal, now);
    cal.setAttribute('aria-label', 'Today is ' + format(now, 'en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
    if (!reduced) {
      /* Yesterday's page, which tears off as the page opens. */
      var yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      var old = doc.createElement('div');
      old.className = 'cal__old';
      old.setAttribute('aria-hidden', 'true');
      old.innerHTML = cal.innerHTML;
      fill(old, yesterday);
      cal.appendChild(old);
      old.addEventListener('animationend', function () {
        if (old.parentNode) old.parentNode.removeChild(old);
      });
    }
  }

  /* ---------- Things that fade in as you scroll ---------- */

  var revealed = all('.reveal');
  if (revealed.length) {
    if ('IntersectionObserver' in window && !reduced) {
      var watcher = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            watcher.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      revealed.forEach(function (el) { watcher.observe(el); });
    } else {
      revealed.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- Pause button for everything that moves by itself ---------- */

  var pause = doc.querySelector('[data-motion]');
  if (pause) {
    if (reduced) {
      pause.hidden = true;
    } else {
      pause.hidden = false;
      html.classList.add('has-pause');
      pause.addEventListener('click', function () {
        var off = html.classList.toggle('motion-off');
        var label = off ? 'Play animations' : 'Pause animations';
        // The name of the button says what it does next, so it needs no pressed state.
        pause.setAttribute('data-off', off ? 'true' : 'false');
        pause.setAttribute('aria-label', label);
        pause.title = label;
      });
    }
  }

  /* ---------- The phone demo ---------- */

  var demo = null;
  var phone = doc.querySelector('[data-demo]');
  if (phone && window.DramaDayDemo && I18N.strings) {
    demo = window.DramaDayDemo.mount(phone, motionOff);
  }

  function showInDemo(action) {
    if (!demo) return;
    action();
    demo.element.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  }

  all('[data-demo-tab]').forEach(function (button) {
    if (!demo) {
      button.hidden = true;
      return;
    }
    button.addEventListener('click', function () {
      showInDemo(function () { demo.setTab(button.getAttribute('data-demo-tab'), true); });
    });
  });

  all('[data-demo-open]').forEach(function (button) {
    if (!demo) {
      button.hidden = true;
      return;
    }
    button.addEventListener('click', function () {
      showInDemo(function () { demo.open(button.getAttribute('data-demo-open')); });
    });
  });

  /* ---------- A soft light that follows the pointer on the tickets ---------- */

  all('.ticket').forEach(function (ticket) {
    ticket.addEventListener('pointermove', function (event) {
      var box = ticket.getBoundingClientRect();
      ticket.style.setProperty('--mx', ((event.clientX - box.left) / box.width) * 100 + '%');
      ticket.style.setProperty('--my', ((event.clientY - box.top) / box.height) * 100 + '%');
    });
  });

  /* ---------- Languages: one word, fourteen ways ---------- */

  var langStage = doc.querySelector('[data-langs]');
  if (langStage && I18N.strings) {
    var word = langStage.querySelector('[data-lang-word]');
    var tabBar = langStage.querySelector('[data-lang-tabs]');
    var chips = all('[data-lang]', langStage);
    var codes = chips.map(function (chip) { return chip.getAttribute('data-lang'); });
    var current = 'en';
    var auto = true;
    var seen = false;

    var show = function (code) {
      var strings = I18N.strings[code];
      if (!strings) return;
      var rtl = (I18N.languages || []).some(function (l) { return l.code === code && l.rtl; });
      current = code;
      var span = doc.createElement('span');
      span.lang = code;
      span.dir = rtl ? 'rtl' : 'ltr';
      span.className = 'swap';
      span.textContent = strings['tabs.home'];
      word.textContent = '';
      word.appendChild(span);
      tabBar.lang = code;
      tabBar.dir = rtl ? 'rtl' : 'ltr';
      all('[data-lang-tab]', tabBar).forEach(function (item) {
        item.textContent = strings['tabs.' + item.getAttribute('data-lang-tab')];
      });
      chips.forEach(function (chip) {
        chip.setAttribute('aria-pressed', chip.getAttribute('data-lang') === code ? 'true' : 'false');
      });
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        auto = false;
        /* Announce the change only when the visitor asked for it. */
        word.setAttribute('aria-live', 'polite');
        show(chip.getAttribute('data-lang'));
        if (demo) demo.setLang(current);
      });
    });

    if (demo) {
      demo.onLang(function (code) {
        auto = false;
        show(code);
      });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        seen = entries[0].isIntersecting;
      }, { threshold: 0.3 }).observe(langStage);
    }

    /* Until someone picks a language, the word walks through all of them. */
    setInterval(function () {
      if (!auto || !seen || motionOff() || doc.hidden) return;
      if (langStage.matches(':hover') || langStage.contains(doc.activeElement)) return;
      show(codes[(codes.indexOf(current) + 1) % codes.length]);
    }, 2300);
  }

  /* ---------- Support: search the answers ---------- */

  var search = doc.querySelector('[data-faq-search]');
  if (search) {
    var items = all('.faq');
    var groups = all('.faq-group');
    var none = doc.querySelector('[data-faq-none]');
    var count = doc.querySelector('[data-faq-count]');
    var escapeHtml = function (text) {
      return text.replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };
    var data = items.map(function (item) {
      var summary = item.querySelector('.faq__q') || item.querySelector('summary');
      var title = summary.textContent.trim();
      return { item: item, summary: summary, title: title, text: (title + ' ' + item.textContent).toLowerCase() };
    });

    var filter = function () {
      var words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      data.forEach(function (entry) {
        var match = words.every(function (w) { return entry.text.indexOf(w) !== -1; });
        entry.item.hidden = !match;
        if (match) shown += 1;
        /* Mark the words in the question. */
        var out = escapeHtml(entry.title);
        if (words.length && match) {
          var pattern = words
            .slice()
            .sort(function (a, b) { return b.length - a.length; })
            .map(function (w) { return escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); })
            .join('|');
          out = out.replace(new RegExp('(' + pattern + ')', 'gi'), '<mark>$1</mark>');
        }
        entry.summary.innerHTML = out;
      });
      groups.forEach(function (group) {
        group.hidden = !group.querySelector('.faq:not([hidden])');
      });
      if (none) none.hidden = shown !== 0;
      if (count) {
        count.textContent = words.length
          ? shown === 0
            ? 'No answer found.'
            : shown === 1
              ? '1 answer found.'
              : shown + ' answers found.'
          : '';
      }
    };

    search.addEventListener('input', filter);
    search.form && search.form.addEventListener('submit', function (event) { event.preventDefault(); });

    /* A link such as support/#faq-trailer opens that answer. */
    var openFromHash = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      var target = id && doc.getElementById(id);
      if (target && target.tagName === 'DETAILS') target.open = true;
    };
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  }

  /* ---------- Support: copy the email address ---------- */

  all('[data-copy]').forEach(function (button) {
    var label = button.querySelector('[data-copy-label]') || button;
    var first = label.textContent;
    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy');
      var done = function () {
        label.textContent = 'Copied';
        setTimeout(function () { label.textContent = first; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var area = doc.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        doc.body.appendChild(area);
        area.select();
        try {
          if (doc.execCommand('copy')) done();
        } catch (error) {}
        doc.body.removeChild(area);
      }
    });
  });

  /* ---------- Privacy policy: show where you are in the contents ---------- */

  var toc = doc.querySelector('[data-toc]');
  if (toc && 'IntersectionObserver' in window) {
    var links = {};
    all('a[href^="#"]', toc).forEach(function (link) {
      links[link.getAttribute('href').slice(1)] = link;
    });
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          for (var id in links) links[id].removeAttribute('aria-current');
          var link = links[entry.target.id];
          if (link) link.setAttribute('aria-current', 'true');
        });
      },
      { rootMargin: '-18% 0px -72% 0px' }
    );
    for (var id in links) {
      var section = doc.getElementById(id);
      if (section) spy.observe(section);
    }
  }
})();
