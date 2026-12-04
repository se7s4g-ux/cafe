/* Cafe theme: every page derives its colours from the cafe's own bg and accent.
   Loaded by index.html, staff/ and admin/ so the logic lives in one place.
   Sets: page gradient, cards, ink/muted text, accent + soft/line/dark/on-accent,
   status colours (new / in progress / done), danger + ok, input surfaces.
   Anything that would fall below a readable contrast against the cards is
   pushed toward white or black until it clears the floor. */
window.ovTheme = function(bg, accent){
  try{
    var st = document.documentElement.style;
    function hx(h){ var m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim()); return m ? parseInt(m[1], 16) : null; }
    function h2(n){ var out = '', i, v, t; for(i = 16; i >= 0; i -= 8){ v = (n >> i) & 255; t = v.toString(16); out += (t.length < 2 ? '0' : '') + t; } return '#' + out; }
    function mix(n, t, p){
      var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      var tr = (t >> 16) & 255, tg = (t >> 8) & 255, tb = t & 255;
      return (Math.round(r + (tr - r) * p) << 16) | (Math.round(g + (tg - g) * p) << 8) | Math.round(b + (tb - b) * p);
    }
    function lum(n){ var r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
      function f(c){ return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
    function ratio(a, b){ var la = lum(a), lb = lum(b), hi = Math.max(la, lb), lo = Math.min(la, lb); return (hi + 0.05) / (lo + 0.05); }
    function rgba(n, a){ return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
    /* push a colour toward white or black until it reads on the given surface */
    function tune(n, surface, floor){
      var out = n, g = 0, dir = lum(surface) > 0.42 ? 0x000000 : 0xffffff;
      while(ratio(out, surface) < floor && g < 18){ out = mix(out, dir, 0.10); g++; }
      return out;
    }
    var bgN = hx(bg); if(bgN == null) bgN = 0x0a1a12;
    var card, card2;
    if(lum(bgN) > 0.42){
      st.setProperty('--bg-top', h2(mix(bgN, 0xffffff, 0.55)));
      st.setProperty('--bg-bot', h2(mix(bgN, 0x000000, 0.16)));
      card = mix(bgN, 0x000000, 0.08); card2 = mix(bgN, 0x000000, 0.18);
    } else {
      st.setProperty('--bg-top', h2(mix(bgN, 0xffffff, 0.18)));
      st.setProperty('--bg-bot', h2(mix(bgN, 0x000000, 0.55)));
      card = mix(bgN, 0xffffff, 0.09); card2 = mix(bgN, 0x000000, 0.30);
    }
    var ink = ratio(0xf7f0dd, card) >= ratio(0x171310, card) ? 0xf7f0dd : 0x171310;
    var target = lum(card) > 0.42 ? 0x000000 : 0xffffff, guard = 0;
    while(ratio(ink, card) < 5 && guard < 14){ ink = mix(ink, target, 0.12); guard++; }
    var muted = mix(ink, card, 0.30);
    st.setProperty('--bg', h2(bgN));
    st.setProperty('--card', h2(card));
    st.setProperty('--card2', h2(card2));
    st.setProperty('--ink', h2(ink));
    st.setProperty('--muted', h2(muted));
    var a = hx(accent); if(a == null) a = 0xd6ad47;
    a = tune(a, card, 3.2);
    st.setProperty('--accent', h2(a));
    st.setProperty('--gold', h2(a));
    st.setProperty('--accent-rgb', ((a >> 16) & 255) + ',' + ((a >> 8) & 255) + ',' + (a & 255));
    st.setProperty('--line', rgba(a, .45));
    st.setProperty('--accent-soft', rgba(a, .15));
    st.setProperty('--accent-wash', rgba(a, .30));
    st.setProperty('--accent-dark', h2(mix(a, 0x000000, 0.35)));
    st.setProperty('--on-accent', ratio(0x1a1408, a) >= ratio(0xffffff, a) ? '#1a1408' : '#ffffff');
    /* status colours keep their own hues so they stay distinct from the accent */
    /* new = blue, done = green, warn = amber, in progress = violet: none of them share the accent's hue */
    var stNew = tune(0x6fb4ff, card, 3.0), stDone = tune(0x5fd08a, card, 3.0), stWarn = tune(0xe8a33a, card, 3.0), stProg = tune(0xb98cff, card, 3.0);
    var danger = tune(0xff6a52, card, 3.0);
    st.setProperty('--st-new', h2(stNew));
    st.setProperty('--st-prog', h2(stProg));
    st.setProperty('--st-warn', h2(stWarn));
    st.setProperty('--st-warn-soft', rgba(stWarn, .18));
    st.setProperty('--st-done', h2(stDone));
    st.setProperty('--ok', h2(stDone));
    st.setProperty('--danger', h2(danger));
    st.setProperty('--danger-rgb', ((danger >> 16) & 255) + ',' + ((danger >> 8) & 255) + ',' + (danger & 255));
    st.setProperty('--st-new-soft', rgba(stNew, .18));
    st.setProperty('--st-prog-soft', rgba(stProg, .18));
    st.setProperty('--st-done-soft', rgba(stDone, .18));
    st.setProperty('--danger-soft', rgba(danger, .16));
    st.setProperty('--danger-dark', h2(mix(danger, 0x000000, 0.35)));
    st.setProperty('--on-danger', ratio(0x1a0a06, danger) >= ratio(0xffffff, danger) ? '#1a0a06' : '#ffffff');
    st.setProperty('--input-bg', lum(card) > 0.42 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.06)');
    st.setProperty('--input-line', lum(card) > 0.42 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.14)');
    window.ovThemeInfo = {
      bg: h2(bgN), card: h2(card), ink: h2(ink), muted: h2(muted), accent: h2(a),
      inkRatio: Math.round(ratio(ink, card) * 100) / 100,
      mutedRatio: Math.round(ratio(muted, card) * 100) / 100,
      accentRatio: Math.round(ratio(a, card) * 100) / 100,
      newRatio: Math.round(ratio(stNew, card) * 100) / 100,
      progRatio: Math.round(ratio(stProg, card) * 100) / 100,
      doneRatio: Math.round(ratio(stDone, card) * 100) / 100,
      warnRatio: Math.round(ratio(stWarn, card) * 100) / 100,
      dangerRatio: Math.round(ratio(danger, card) * 100) / 100,
      newVsAccent: Math.round(ratio(stNew, a) * 100) / 100,
      progVsAccent: Math.round(ratio(stProg, a) * 100) / 100,
      doneVsAccent: Math.round(ratio(stDone, a) * 100) / 100
    };
  }catch(e){}
};
