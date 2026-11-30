/* =====================================================================
   GLIDE WEBSITE - PAGE BEHAVIOUR
   Takes the words and pictures from content.js, puts them on the page,
   and runs the interactive parts (the typing demo and the notes window).

   You normally do not need to edit this file.
   To change text or images, edit content.js instead.
   ===================================================================== */

(function(){
  var C = window.GLIDE;                       // everything from content.js
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- small helpers ---------- */
  function $(id){ return document.getElementById(id); }
  // makes text safe to put inside HTML
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function setText(id, text){ var el = $(id); if (el) el.textContent = text || ''; }
  // a heading: white part + coloured part
  function setHeading(id, part){
    var el = $(id); if (!el) return;
    el.innerHTML = esc(part.heading || '') + (part.headingColored ? ' <span class="hl">' + esc(part.headingColored) + '</span>' : '');
  }
  function icon(name, extra){ return '<svg class="icon' + (extra ? ' ' + extra : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }

  // today's real date, written the way the app writes it: "Sat, Oct 3"
  var now = new Date();
  var DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var TODAY = DOW[now.getDay()] + ', ' + MON[now.getMonth()] + ' ' + now.getDate();

  /* ---------- Glide's syntax ---------- */
  // what each symbol means (the app's own wording, from Settings > Syntax)
  var TIPS = { '~': 'how long it takes', '!': 'when it is due', '>': 'which note it goes to', '@': 'repeats' };
  function isToken(w){ return TIPS[w.charAt(0)] && w.length > 1; }

  // reads one line the way the app does:
  // "[ ]" makes a task, a time at the start schedules it, ~ ! > @ are extras
  function parse(line){
    var m = line.match(/^\[\s?(x?)\]\s*(.*)$/i);
    if (!m) return { task: false, text: line };
    var body = m[2];
    var t = body.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?/i);
    var hour = null, minute = 0;
    if (t){
      hour = parseInt(t[1], 10); minute = parseInt(t[2], 10);
      var ap = t[3] ? t[3].toLowerCase() : '';
      if (ap === 'pm' && hour < 12) hour += 12;
      if (ap === 'am' && hour === 12) hour = 0;
      if (hour > 23 || minute > 59) hour = null;
    }
    var toks = {};
    body.split(' ').forEach(function(w){ if (isToken(w)) toks[w.charAt(0)] = w.slice(1); });
    var name = body.replace(/^(\d{1,2}):(\d{2})\s*(am|pm)?\s*/i, '').split(' ').filter(function(w){ return !isToken(w); }).join(' ').trim();
    return { task: true, done: m[1] !== '', hour: hour, minute: minute, name: name || 'untitled', toks: toks };
  }
  // 19:00 -> "7pm" (long, for tags) or "7p" (short, for the timeline), as the app writes it
  function timeLabel(hour, minute, short){
    var h12 = hour % 12 === 0 ? 12 : hour % 12;
    return h12 + (minute ? ':' + (minute < 10 ? '0' : '') + minute : '') + (hour < 12 ? 'a' : 'p') + (short ? '' : 'm');
  }
  function tag(kind, text, tip){ return '<span class="tag ' + kind + '" data-tip="' + tip + '">' + esc(text) + '</span>'; }
  // normal text, with `backticks` turned into code
  function inline(text){ return esc(text).replace(/`([^`]+)`/g, '<code>$1</code>'); }

  // turns one line of a note into what you see in the app
  function lineEl(line){
    var el, p = parse(line);
    if (p.task){
      // a task: checkbox, name, then coloured tags
      el = document.createElement('button');
      el.type = 'button';
      el.className = 'tk' + (p.done ? ' done' : '');
      el.setAttribute('aria-pressed', String(p.done));
      var when = [p.toks['!'], p.hour !== null ? timeLabel(p.hour, p.minute) : ''].filter(Boolean).join(' ');
      el.innerHTML = '<span class="cb" aria-hidden="true"></span><span class="tk-name">' + esc(p.name) + '</span>' +
        (when ? tag('amber', when, p.toks['!'] ? TIPS['!'] : 'when it is scheduled') : '') +
        (p.toks['>'] ? tag('green', '>' + p.toks['>'], TIPS['>']) : '') +
        (p.toks['@'] ? tag('blue', '@' + p.toks['@'], TIPS['@']) : '') +
        (p.toks['~'] ? tag('grey', '~' + p.toks['~'], TIPS['~']) : '');
    } else if (/^##\s+/.test(line)){
      el = document.createElement('div'); el.className = 'n-h2'; el.textContent = line.replace(/^##\s+/, '');
    } else if (/^#\s+/.test(line)){
      el = document.createElement('div'); el.className = 'n-title'; el.textContent = line.replace(/^#\s+/, '');
    } else {
      el = document.createElement('div'); el.className = 'nt'; el.innerHTML = inline(line);
    }
    return el;
  }
  // draws a whole note into a box; "meta" is the small grey line under the title
  function renderNote(box, lines, meta){
    box.innerHTML = '';
    lines.forEach(function(l, i){
      box.appendChild(lineEl(l));
      if (i === 0 && meta && /^#\s+/.test(l)){
        var m = document.createElement('div'); m.className = 'n-meta'; m.textContent = meta; box.appendChild(m);
      }
    });
  }
  function noteTitle(lines){ return /^#\s+/.test(lines[0] || '') ? lines[0].replace(/^#\s+/, '') : 'Untitled'; }
  function wordCount(lines){ return lines.join(' ').replace(/[#`\[\]]/g, ' ').split(/\s+/).filter(Boolean).length; }

  /* ---------- pieces of the app window ---------- */
  // one task card on the timeline
  function cardHtml(it){
    if (it.nowLine) return '<div class="tl-now"><span>' + esc(it.nowLine) + '</span></div>';
    return '<div class="tl' + (it.done ? ' done' : '') + (it.upNext ? ' up' : '') + '"><span class="tl-h">' + esc(it.time || '') + '</span>' +
      '<div class="tl-b">' + (it.upNext ? '<span class="up-tag">UP NEXT</span>' : '') + '<b>' + esc(it.task) + '</b>' +
      (it.note ? '<span>' + esc(it.note) + '</span>' : '') + '</div></div>';
  }
  // the left sidebar: "TIMELINE", today's real date, this week, then the task cards
  function railHtml(groups, someday, ids){
    ids = ids || {};
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));   // Monday
    var week = '';
    for (var i = 0; i < 7; i++){
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      week += '<span' + (d.getDate() === now.getDate() ? ' class="today"' : '') + '><i>' + 'MTWTFSS'.charAt(i) + '</i><b>' + d.getDate() + '</b></span>';
    }
    var body = (groups || []).map(function(g, gi){
      return '<div class="grp-h' + (gi === 0 ? ' today' : '') + '"><span>' + esc(g.day).toUpperCase() + '</span>' +
               '<span' + (gi === 0 && ids.count ? ' id="' + ids.count + '"' : '') + '>' + esc(g.count || '') + '</span></div>' +
             '<div class="timeline"' + (gi === 0 && ids.timeline ? ' id="' + ids.timeline + '"' : '') + '>' + g.items.map(cardHtml).join('') + '</div>';
    }).join('');
    return '<div class="traffic"><span class="r"></span><span class="y"></span><span class="g"></span></div>' +
           '<div class="rail-label">TIMELINE</div><div class="rail-date">' + TODAY + '</div>' +
           '<div class="week">' + week + '</div>' + body +
           '<div class="someday">SOMEDAY · <span' + (ids.someday ? ' id="' + ids.someday + '"' : '') + '>' + (someday || 0) + '</span></div>';
  }
  // the toolbar: the GLIDE pill, the open note's tab, and search/settings
  function toolbarHtml(tabName){
    return '<span class="pill">' + icon('plane', 'fill') + '<b>' + esc(C.header.name) + '</b>' + icon('book') + icon('check') + '</span>' +
           (tabName ? '<span class="tab">' + esc(tabName) + '</span>' : '') +
           '<span class="pill">' + icon('search') + icon('gear') + '</span>';
  }
  // the breadcrumb row: "School > AP CSA > Note name      64 words . Saved"
  function crumbsHtml(folders, name, words){
    return '<span>' + (folders || []).map(esc).join(' › ') + ((folders || []).length ? ' › ' : '') + '<b>' + esc(name) + '</b></span>' +
           '<span class="mono">' + words + ' words<span class="saved">Saved</span></span>';
  }

  /* =====================================================================
     1. PUT THE WORDS AND PICTURES ON THE PAGE
     ===================================================================== */

  // ---- top bar ----
  $('wordmark').innerHTML = (C.images.logo
      ? '<img class="logo-img" src="' + esc(C.images.logo) + '" alt="">'
      : icon('plane', 'fill')) + '<b>' + esc(C.header.name) + '</b>';
  setText('header-button', C.header.button);
  document.querySelectorAll('.js-name').forEach(function(el){ el.textContent = C.header.name; });

  // ---- hero ----
  // the "Coming soon" label: hidden if content.js leaves it empty
  if (C.hero.badge){ $('hero-badge').innerHTML = '<span class="badge-dot"></span>' + esc(C.hero.badge); }
  else { $('hero-badge').hidden = true; }
  setHeading('hero-heading', C.hero);
  setText('hero-text', C.hero.text);
  setText('hero-button', C.hero.button);
  setText('hero-small', C.hero.smallPrint);
  if (C.links && C.links.beta && C.hero.download){
    $('hero-download').href = C.links.beta;
    $('hero-download').textContent = C.hero.download;
    $('hero-download').hidden = false;
  }

  // hero window: your screenshot if you set one, otherwise the drawn app
  (function(){
    var box = $('hero-window');
    if (C.images.heroScreenshot){
      box.innerHTML = '<img class="shot" src="' + esc(C.images.heroScreenshot) + '" alt="The Glide app">';
      return;
    }
    var W = C.heroWindow, title = noteTitle(W.note);
    box.innerHTML = '<div class="app" role="group" aria-label="Example of a note in the Glide app">' +
      '<aside class="rail" aria-hidden="true">' + railHtml(W.timeline, W.someday) + '</aside>' +
      '<div class="pane"><div class="toolbar" aria-hidden="true">' + toolbarHtml(title) + '</div>' +
      '<div class="crumbs" aria-hidden="true">' + crumbsHtml(W.folders, title, wordCount(W.note)) + '</div>' +
      '<div class="editor" id="hero-editor"></div></div></div>';
    var ed = $('hero-editor');
    renderNote(ed, W.note, (W.folders || []).join(' / ').toLowerCase() + ' · ' + W.edited);
    // a blinking cursor on the last line, as if you were still writing
    var t = document.createElement('div');
    t.className = 'nt typing'; t.innerHTML = '<span class="caret"></span>';
    ed.appendChild(t);
  })();

  // ---- demo ----
  setHeading('demo-heading', C.demo);
  setText('demo-text', C.demo.text);
  setText('demo-hint', C.demo.hint);
  $('demo-toolbar').innerHTML = toolbarHtml();
  // the demo's timeline starts empty; tasks you type with a time add their own cards
  $('demo-rail').innerHTML = railHtml([{ day: 'Today', count: '', items: [] }], 0, { timeline: 'sim-rail', count: 'sim-count', someday: 'sim-untimed' });
  C.demo.examples.forEach(function(text){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = text;
    $('demo-examples').appendChild(b);
  });

  // ---- notes ----
  setHeading('notes-heading', C.notes);
  setText('notes-text', C.notes.text);
  setText('notes-hint', C.notes.hint);
  if (C.images.notesScreenshot){
    $('notes-window').innerHTML = '<img class="shot" src="' + esc(C.images.notesScreenshot) + '" alt="Notes in the Glide app">';
  } else {
    $('notes-rail').innerHTML = railHtml(C.notes.timeline, C.notes.someday);
  }

  // ---- links: GitHub in the top bar and the footer ----
  var gh = C.links && C.links.github;
  if (gh){
    $('header-github').href = gh;
    $('header-github').setAttribute('aria-label', 'Glide on GitHub');
    $('header-github').innerHTML = icon('github') + '<span>GitHub</span>';
    $('footer-github').href = gh;
    $('footer-github').innerHTML = icon('github') + 'GitHub';
  } else {
    $('header-github').hidden = true; $('footer-github').hidden = true;
  }
  setText('footer-text', C.footer && C.footer.text);

  // ---- mini window: three small views, like the app's menu bar window ----
  (function(){
    var M = C.mini, W = C.heroWindow;
    setHeading('mini-heading', M);
    setText('mini-text', M.text);
    var DOWS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    var clock = DOWS[now.getDay()] + ' ' + MON[now.getMonth()] + ' ' + now.getDate() + '  ' +
      ((now.getHours() % 12) || 12) + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes() + (now.getHours() < 12 ? ' AM' : ' PM');
    // the Mac menu bar strip above each window, with the plane icon lit
    var menubar = '<div class="menubar"><span class="mb-plane">' + icon('plane', 'fill') + '</span>' + icon('wifi') + '<span>' + clock + '</span></div>';
    // the header every mini view shares; "on" picks which of the three icons is lit
    function head(on, title){
      return '<div class="mini-head"><span class="mini-pill">' + icon('plane', 'fill') + '<b>' + esc(C.header.name) + '</b>' +
        '<i class="' + (on === 1 ? 'on' : '') + '">' + icon('book') + '</i><i class="' + (on === 0 ? 'on' : '') + '">' + icon('check') + '</i><i class="' + (on === 2 ? 'on' : '') + '">' + icon('cal') + '</i></span>' +
        '<span class="mini-title">' + title + '</span><span class="mini-pill tight">' + icon('search') + icon('open') + '</span></div>';
    }
    // the week strip, Monday to Sunday, with today circled
    function week(){
      var start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)), out = '';
      for (var i = 0; i < 7; i++){
        var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        out += '<span' + (d.toDateString() === now.toDateString() ? ' class="today"' : '') + '><i>' + 'MTWTFSS'.charAt(i) + '</i><b>' + d.getDate() + '</b></span>';
      }
      return '<div class="week">' + out + '</div>';
    }
    // 1. timeline
    var timeline = head(0, esc(TODAY)) + '<div class="mini-body">' + week() +
      W.timeline.map(function(g, gi){
        return '<div class="grp-h' + (gi === 0 ? ' today' : '') + '"><span>' + esc(g.day).toUpperCase() + '</span><span>' + esc(g.count || '') + '</span></div>' +
          '<div class="timeline">' + g.items.map(cardHtml).join('') + '</div>';
      }).join('') + '</div>' +
      '<div class="mini-add">' + icon('plus') + esc(M.addPlaceholder) + '</div>';
    // 2. a note
    var noteBox = document.createElement('div');
    renderNote(noteBox, W.note, (W.folders || []).join(' / ').toLowerCase() + ' · ' + W.edited);
    var notes = head(1, 'Notes') + '<div class="mini-body mini-note">' + noteBox.innerHTML + '</div>' +
      '<div class="mini-foot"><span>' + esc(M.noteFooter) + '</span><span>⌘F find  ⌘O open</span></div>';
    // 3. the month, with a dot under days that have tasks
    var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var first = new Date(now.getFullYear(), now.getMonth(), 1);
    var days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var lead = (first.getDay() + 6) % 7, cells = '';
    var busy = [0, 1, 3, 6, 8, 11, -2, -5];                     // days around today that show a dot
    for (var b = 0; b < lead; b++) cells += '<span></span>';
    for (var d = 1; d <= days; d++){
      var off = d - now.getDate();
      cells += '<span class="' + (off === 0 ? 'today' : '') + (off < 0 ? ' past' : '') + '"><b>' + d + '</b>' + (busy.indexOf(off) >= 0 ? '<em></em>' : '') + '</span>';
    }
    var todayGroup = W.timeline[0];
    var month = head(2, MONTHS[now.getMonth()]) + '<div class="mini-body">' +
      '<div class="month"><div class="month-h"><span>' + MONTHS[now.getMonth()].slice(0, 3).toUpperCase() + ' ' + now.getFullYear() + '</span></div>' +
      '<div class="month-dow">' + 'MTWTFSS'.split('').map(function(c){ return '<i>' + c + '</i>'; }).join('') + '</div>' +
      '<div class="month-grid">' + cells + '</div></div>' +
      '<div class="grp-h today"><span>TODAY</span><span>' + todayGroup.items.filter(function(i){ return !i.nowLine; }).length + ' tasks</span></div>' +
      '<div class="timeline">' + todayGroup.items.filter(function(i){ return !i.nowLine; }).map(function(i){
        return cardHtml({ time: i.time, task: i.task, note: i.note, done: i.done, upNext: false });
      }).join('') + '</div></div>';

    $('mini-grid').innerHTML = [timeline, notes, month].map(function(view, i){
      return '<figure class="mini-shot"><figcaption>' + esc(M.labels[i] || '') + '</figcaption>' +
        '<div class="mini-screen" aria-hidden="true">' + menubar + '<div class="mini">' + view + '</div></div></figure>';
    }).join('');
  })();

  // ---- features ----
  setHeading('features-heading', C.features);
  setText('features-text', C.features.text);
  // finished features: one row per group, title on the left, features on the right
  $('features-list').innerHTML = C.features.groups.map(function(g){
    return '<div class="f-row ' + esc(g.color || 'blue') + '">' +
      '<div class="f-side"><h3>' + esc(g.title) + '</h3>' + (g.summary ? '<p>' + esc(g.summary) + '</p>' : '') + '</div>' +
      '<ul class="f-list">' + g.items.map(function(f, i){
        // in a group with an odd number of features, the first one spans the full width
        return '<li' + (i === 0 && g.items.length % 2 ? ' class="lead"' : '') + '><svg class="f-tick" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="m6 10.2 2.6 2.6L14 7.4"/></svg>' +
               '<div><b>' + esc(f.name) + '</b><span>' + esc(f.text) + '</span></div></li>';
      }).join('') + '</ul></div>';
  }).join('');

  // ---- steps (only drawn if index.html has the steps section) ----
  if ($('steps-list')){
  setHeading('steps-heading', C.steps);
  $('steps-list').innerHTML = C.steps.list.map(function(s, i){
    return '<div class="step"><div class="step-num">' + (i < 9 ? '0' : '') + (i + 1) + '</div><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></div>';
  }).join('');
  }

  // ---- coming soon ----
  setHeading('soon-heading', C.comingSoon);
  setText('soon-text', C.comingSoon.text);
  // coming soon: quiet columns of plain lines, so it never competes with what's finished
  $('soon-groups').innerHTML = C.comingSoon.groups.map(function(g){
    return '<div class="soon-col"><h3>' + esc(g.title) + '</h3><ul>' +
      g.items.map(function(it){ return '<li>' + esc(it) + '</li>'; }).join('') + '</ul>' +
      // optional note under the list
      (g.note ? '<p class="soon-note">' + esc(g.note) + '</p>' : '') + '</div>';
  }).join('');

  // ---- ending ----
  setHeading('ending-heading', C.ending);
  setText('ending-text', C.ending.text);
  setText('ending-button', C.ending.button);

  /* =====================================================================
     2. CHECKING TASKS OFF (works in every app window on the page)
     ===================================================================== */
  document.addEventListener('click', function(e){
    var tk = e.target.closest && e.target.closest('.tk');
    if (!tk) return;
    var done = tk.classList.toggle('done');
    tk.setAttribute('aria-pressed', String(done));
    if (tk._card){ tk._card.classList.toggle('done', done); refreshCount(); }   // fade it on the timeline too
    if (tk._untimed) setUntimed(done ? -1 : 1);                  // keep the "Someday" count right
    if (done && window.glideRoll) window.glideRoll();            // the plane does a roll (see flight.js)
  });

  /* =====================================================================
     3. THE TYPING DEMO
     ===================================================================== */
  var form = $('sim-form'), input = $('sim-input'), hintEl = $('sim-hint');
  var editorEl = $('sim-editor'), railEl = $('sim-rail'), untimedEl = $('sim-untimed');
  var busy = false;                            // true while an example is typing itself

  input.placeholder = C.demo.placeholder;
  input.setAttribute('aria-label', 'Type a note, or start with [ ] to add a task');

  function setUntimed(delta){ untimedEl.textContent = String(Math.max(0, parseInt(untimedEl.textContent, 10) + delta)); }
  // "2 left" beside TODAY on the demo's timeline
  function refreshCount(){
    var open = railEl.querySelectorAll('.tl:not(.done)').length;
    $('sim-count').textContent = railEl.querySelectorAll('.tl').length ? open + ' left' : '';
  }

  // adds a card to the demo's timeline, keeping the cards in time order
  function addCard(p){
    var holder = document.createElement('div');
    holder.innerHTML = cardHtml({ time: timeLabel(p.hour, p.minute, true), task: p.name, note: p.toks['>'] || 'Today' });
    var card = holder.firstChild, mins = p.hour * 60 + p.minute, before = null;
    card.setAttribute('data-m', mins);
    var rows = railEl.querySelectorAll('.tl');
    for (var i = 0; i < rows.length; i++){ if (parseInt(rows[i].getAttribute('data-m'), 10) > mins){ before = rows[i]; break; } }
    railEl.insertBefore(card, before);
    return card;
  }

  // the line under the box that says what Glide makes of what you are typing
  function describe(line){
    if (!line.trim()) return esc(C.demo.tryText);
    var p = parse(line.trim());
    if (!p.task){
      if (/^##?\s+/.test(line.trim())) return '<b>Heading</b> · a line starting with # or ## becomes a heading';
      return '<b>Note</b> · plain text stays a note. Start with [] to make it a task';
    }
    var bits = ['<b>Task</b>', p.hour !== null ? 'on the timeline at ' + timeLabel(p.hour, p.minute) : 'no time set'];
    if (p.toks['~']) bits.push('takes ' + esc(p.toks['~']));
    if (p.toks['!']) bits.push('due ' + esc(p.toks['!']));
    if (p.toks['>']) bits.push('goes to ' + esc(p.toks['>']));
    if (p.toks['@']) bits.push('repeats ' + esc(p.toks['@']));
    return bits.join(' · ');
  }
  function refreshHint(){ hintEl.innerHTML = describe(input.value); }
  input.addEventListener('input', refreshHint);
  refreshHint();

  // adds a finished line to the window (and to the timeline if it has a time)
  function land(line, animate){
    var p = parse(line);
    var el = lineEl(line);
    if (animate) el.classList.add('item-land');
    if (p.task){
      if (p.hour !== null){
        el._card = addCard(p);
        if (animate) el._card.classList.add('item-land');
        if (p.done) el._card.classList.add('done');
        refreshCount();
      } else if (!p.done){
        el._untimed = true;
        setUntimed(1);
      }
    }
    editorEl.insertBefore(el, form);
    // keep the window from growing forever: the oldest line drops off
    var lines = editorEl.querySelectorAll('.tk, .nt, .n-h2, .n-title');
    if (lines.length > 8){
      var old = lines[0];
      if (old._card){ old._card.remove(); refreshCount(); }
      if (old._untimed && !old.classList.contains('done')) setUntimed(-1);
      old.remove();
    }
  }
  (C.demo.startingLines || []).forEach(function(l){ land(l, false); });

  // pressing return in the box
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var line = input.value.trim();
    if (!line || busy) return;
    land(line, true);
    input.value = '';
    refreshHint();
  });

  // clicking an example: it types itself into the box, then lands
  document.querySelectorAll('.chip').forEach(function(chip){
    chip.addEventListener('click', function(){
      if (busy) return;
      busy = true;
      chip.classList.add('used');
      var line = chip.textContent, i = 0, speed = reduceMotion ? 0 : 22;
      input.value = '';
      (function step(){
        if (i <= line.length){ input.value = line.slice(0, i); refreshHint(); i++; setTimeout(step, speed); }
        else { setTimeout(function(){ land(line, true); input.value = ''; refreshHint(); busy = false; }, 520); }
      })();
    });
  });

  // every "Start typing instantly" button scrolls to the demo and puts the cursor in it
  document.querySelectorAll('.js-go-demo').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.querySelector('.sim').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      input.focus({ preventScroll: true });
    });
  });

  /* =====================================================================
     4. THE NOTES WINDOW (open a note, or search all of them)
     Skipped if you replaced this window with a screenshot.
     ===================================================================== */
  if (!C.images.notesScreenshot){
    var NOTES = C.notes.list;
    var gridEl = $('files-grid'), noteEl = $('files-note'), findEl = $('files-find');
    var bookBtn = $('files-book'), searchBtn = $('files-search');
    var findInput = $('find-input'), resultsEl = $('find-results');

    findInput.placeholder = C.notes.searchPlaceholder;
    findInput.setAttribute('aria-label', C.notes.searchPlaceholder);

    // switches between the three views: 'grid', 'note', 'find'
    function show(view){
      gridEl.hidden = view !== 'grid';
      noteEl.hidden = view !== 'note';
      findEl.hidden = view !== 'find';
      bookBtn.classList.toggle('on', view === 'grid');
      bookBtn.setAttribute('aria-pressed', String(view === 'grid'));
      searchBtn.classList.toggle('on', view === 'find');
      searchBtn.setAttribute('aria-pressed', String(view === 'find'));
    }
    function openNote(note){
      $('files-crumb').innerHTML = crumbsHtml([], note.name, wordCount(note.lines));
      renderNote($('files-lines'), note.lines, C.notes.noteMeta);
      show('note');
    }
    // one tile per note, with its task count worked out from its lines
    NOTES.forEach(function(note){
      var open = note.lines.filter(function(l){ return /^\[\s?\]/.test(l); }).length;
      var total = note.lines.filter(function(l){ return /^\[/.test(l); }).length;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'folder';
      // the first paragraph of the note is shown as a preview on its tile
      var peek = note.lines.filter(function(l){ return !/^(#|\[)/.test(l); })[0] || '';
      b.innerHTML = '<b>' + esc(note.name) + '</b><span class="peek">' + esc(peek.length > 62 ? peek.slice(0, 60) + '…' : peek) + '</span>' +
        '<span class="mono">' + wordCount(note.lines) + ' words · ' + (total ? open + ' open task' + (open === 1 ? '' : 's') : 'no tasks') + '</span>';
      b.addEventListener('click', function(){ openNote(note); });
      gridEl.appendChild(b);
    });
    // search: looks through every line of every note as you type
    function search(){
      var q = findInput.value.trim().toLowerCase();
      resultsEl.innerHTML = '';
      if (!q){ resultsEl.innerHTML = '<div class="empty">Type a word. Every note is searched as you go.</div>'; return; }
      var hits = 0;
      NOTES.forEach(function(note){
        note.lines.forEach(function(line){
          var at = line.toLowerCase().indexOf(q);
          if (at < 0 || hits >= 6) return;
          hits++;
          var r = document.createElement('button');
          r.type = 'button'; r.className = 'result';
          r.innerHTML = '<span class="mono">' + esc(note.name) + '</span>' + esc(line.slice(0, at)) +
            '<mark>' + esc(line.slice(at, at + q.length)) + '</mark>' + esc(line.slice(at + q.length));
          r.addEventListener('click', function(){ openNote(note); });
          resultsEl.appendChild(r);
        });
      });
      if (!hits) resultsEl.innerHTML = '<div class="empty">Nothing in your notes matches “' + esc(findInput.value.trim()) + '”.</div>';
    }
    findInput.addEventListener('input', search);
    bookBtn.addEventListener('click', function(){ show('grid'); });
    searchBtn.addEventListener('click', function(){ show('find'); search(); findInput.focus(); });
  }
})();
