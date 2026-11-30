/* =====================================================================
   GLIDE WEBSITE - ABOUT PAGE BEHAVIOUR
   Fills about.html with the words from content.js > about.
   You normally do not need to edit this file.
   ===================================================================== */

(function(){
  var C = window.GLIDE, A = C.about;

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function setText(id, text){ var el = $(id); if (el) el.textContent = text || ''; }
  function setHeading(id, white, colored){
    $(id).innerHTML = esc(white || '') + (colored ? ' <span class="hl">' + esc(colored) + '</span>' : '');
  }
  function icon(name, extra){ return '<svg class="icon' + (extra ? ' ' + extra : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }

  /* ---------- top bar and footer (the same as the home page) ---------- */
  $('wordmark').innerHTML = (C.images.logo
      ? '<img class="logo-img" src="' + esc(C.images.logo) + '" alt="">'
      : icon('plane', 'fill')) + '<b>' + esc(C.header.name) + '</b>';
  setText('header-button', C.header.button);
  var gh = C.links && C.links.github;
  if (gh){
    $('header-github').href = gh;
    $('header-github').setAttribute('aria-label', 'Glide on GitHub');
    $('header-github').innerHTML = icon('github') + '<span>GitHub</span>';
    $('footer-github').href = gh;
    $('footer-github').innerHTML = icon('github') + 'GitHub';
    $('about-end-github').href = gh;
    $('about-end-github').innerHTML = icon('github') + '<span>' + esc(A.endGithub) + '</span>';
  } else {
    $('header-github').hidden = $('footer-github').hidden = $('about-end-github').hidden = true;
  }
  setText('footer-text', C.footer && C.footer.text);

  /* ---------- the page ---------- */
  setHeading('about-heading', A.heading, A.headingColored);
  setText('about-text', A.text);

  $('about-highlights').innerHTML = (A.highlights || []).map(function(h){ return '<li>' + esc(h) + '</li>'; }).join('');

  setHeading('story-heading', A.storyHeading, A.storyHeadingColored);
  $('story-text').innerHTML = (A.story || []).map(function(p){ return '<p>' + esc(p) + '</p>'; }).join('');

  setHeading('values-heading', A.valuesHeading, A.valuesHeadingColored);
  $('values-list').innerHTML = (A.values || []).map(function(v){
    var mark = v.big ? '<b>' + esc(v.big) + '</b>' : icon(v.icon || 'check');
    return '<li class="goal ' + esc(v.color || 'blue') + '"><span class="goal-mark" aria-hidden="true">' + mark + '</span>' +
           '<h3>' + esc(v.name) + '</h3><p>' + esc(v.text) + '</p></li>';
  }).join('');

  // the team: a photo (or the person's initials) with their name and role
  var team = A.team || [];
  if (!team.length){
    $('team-section').hidden = true;
  } else {
    setText('team-heading', A.teamHeading);
    $('team-list').innerHTML = team.map(function(p){
      var initials = String(p.name || '?').split(/\s+/).map(function(w){ return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
      var face = p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : '<span>' + esc(initials) + '</span>';
      return '<div class="person"><div class="avatar">' + face + '</div><b>' + esc(p.name) + '</b><span>' + esc(p.role || '') + '</span></div>';
    }).join('');
  }

  setHeading('about-end-heading', A.endHeading, A.endHeadingColored);
  setText('about-end-text', A.endText);
  setText('about-end-button', A.endButton);
})();
