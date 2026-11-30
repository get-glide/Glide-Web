/* =====================================================================
   GLIDE WEBSITE - THE 3D SKY (plane, clouds, sun, route)
   Draws the moving background. You normally never need to open this file.

   QUICK EDITS: change the numbers and colours in SETTINGS just below.
   Colours are written 0xRRGGBB - the same as #RRGGBB in CSS.
   (The sky's background gradient itself is in styles.css, under ".sky".)
   ===================================================================== */

var SETTINGS = {
  cloudCount: 90,                 // how many clouds (more = busier sky)
  cloudColors: [0xFFFFFF],        // cloud colour (plain white)
  cloudOpacity: 0.95,             // 1 = solid white, lower = see-through
  cloudsOnRight: 0.5,             // share of clouds on the right side (0.5 = spread evenly)
  sunColor: 0xFFDC96,             // the sun's glow
  accentColor: 0x8B96F5,          // plane outline, and the trail colour at "now"
  trailStartColor: 0xF0865C,      // the flown trail starts this colour...
  trailMiddleColor: 0xF0B455,     // ...passes through this one...
  routeAheadColor: 0xD9DCF5,      // ...and the dashed route ahead is this
  hazeColor: 0x3D479A,            // far-away things fade into this colour
  daysShown: 12,                  // how many days are drawn along the route
  showRouteLine: false,           // true = draw the line the plane flies along
  showSun: false,                 // true = draw the glowing sun
  showRouteDots: false,           // true = show small dots along the route for the hours
  showDayLabels: false            // true = show dates ("mon \u00B7 oct 5") along the route
};

(function(){
  // shared helpers
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var now = new Date();
  var DOW = ['sun','mon','tue','wed','thu','fri','sat'];
  var MON = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  // the small "now cruising" line under the hero buttons (text comes from content.js)
  var NOW_LABEL = (window.GLIDE && GLIDE.hero && GLIDE.hero.nowLabel) || 'now cruising';

  (function initFlight(){
    var S = SETTINGS;
    var canvas = document.getElementById('bg-canvas');
    if (!window.THREE || !canvas) return;

    var BG = S.hazeColor;
    var ACCENT = new THREE.Color(S.accentColor);
    var GREY = new THREE.Color(S.routeAheadColor);
    var DAY = 9;          // world units flown per day
    var PAST = 2;         // days drawn behind today
    var DAYS = S.daysShown; // days on the flight plan

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    scene.fog = new THREE.Fog(BG, 8, 70);
    var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 140);

    var nowDay = PAST + (now.getHours() + now.getMinutes() / 60) / 24;

    // the route: a long, lazy S-curve with gentle climbs and descents
    function route(d, out){
      return out.set(Math.sin(d * 0.8) * 3.2, Math.sin(d * 0.5 + 1) * 1.1, -d * DAY);
    }
    var tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();

    // Turns a drawn canvas into a texture that is pure white everywhere, with
    // only its transparency taken from the drawing. A plain canvas texture stores
    // black in its see-through pixels, and when a cloud or glow is drawn small
    // (far away) that black bleeds in and shows up as dark grey blobs.
    function whiteTexture(c){
      var w = c.width, h = c.height;
      var src = c.getContext('2d').getImageData(0, 0, w, h).data;
      var data = new Uint8Array(w * h * 4);
      for (var y = 0; y < h; y++){
        for (var x = 0; x < w; x++){
          var from = (y * w + x) * 4, to = ((h - 1 - y) * w + x) * 4;   // rows flipped for WebGL
          data[to] = data[to + 1] = data[to + 2] = 255;
          data[to + 3] = src[from + 3];
        }
      }
      var t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
      t.magFilter = THREE.LinearFilter;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.needsUpdate = true;
      return t;
    }

    function softTexture(blobs){
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var g = c.getContext('2d');
      blobs.forEach(function(b){
        var grd = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
        grd.addColorStop(0, 'rgba(255,255,255,' + b[3] + ')');
        grd.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      });
      return whiteTexture(c);
    }
    var dotTex = softTexture([[64, 64, 64, 1], [64, 64, 26, 1]]);
    // a wide, eased falloff for the sun: many stops so it never bands into rings
    var glowTex = (function(){
      var c = document.createElement('canvas'); c.width = c.height = 256;
      var g = c.getContext('2d');
      var grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      for (var k = 0; k <= 16; k++){
        var u = k / 16, a = Math.pow(1 - u, 4);   // steep falloff: a soft haze, no visible disc edge
        grd.addColorStop(u, 'rgba(255,255,255,' + a.toFixed(3) + ')');
      }
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      return whiteTexture(c);
    })();

    // --- a warm sunset sun in the app's note colours: gold core, coral halo
    function glowSprite(color, size, opacity){
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sp.scale.set(size, size, 1); scene.add(sp); return sp;
    }
    var sunHalo = glowSprite(S.sunColor, 34, 0.08);
    var sunGlow = glowSprite(S.sunColor, 18, 0.2);
    var sunCore = glowSprite(0xFFF3D6, 6, 1);
    sunHalo.visible = sunGlow.visible = sunCore.visible = S.showSun;

    // the trail already flown: coral, then gold, then the accent at "now"
    var CORAL = new THREE.Color(S.trailStartColor), GOLD = new THREE.Color(S.trailMiddleColor);
    function pastColor(t){
      var u = Math.max(0, Math.min(1, t / nowDay));
      return u < 0.5 ? CORAL.clone().lerp(GOLD, u * 2) : GOLD.clone().lerp(ACCENT, (u - 0.5) * 2);
    }

    if (S.showRouteLine) (function flownTrail(){
      var pts = [], col = [];
      for (var d = 0; d <= nowDay + 1e-6; d += 0.02){
        route(d, tmp); pts.push(tmp.x, tmp.y, tmp.z);
        var c = pastColor(d); col.push(c.r, c.g, c.b);
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      scene.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })));
    })();
    if (S.showRouteLine) (function plannedRoute(){
      var pts = [];
      for (var d = nowDay; d <= DAYS + 1e-6; d += 0.02) pts.push(route(d, new THREE.Vector3()).clone());
      var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineDashedMaterial({ color: GREY, dashSize: 0.35, gapSize: 0.3, transparent: true, opacity: 0.7 }));
      line.computeLineDistances();
      scene.add(line);
    })();

    // --- hour marks along the route, and a larger waypoint at each midnight
    function marks(filter, size, strength){
      var pos = [], col = [];
      for (var d = 0; d < DAYS; d++){
        for (var h = 0; h < 24; h++){
          if (!filter(h)) continue;
          var t = d + h / 24;
          route(t, tmp); pos.push(tmp.x, tmp.y, tmp.z);
          var gap = Math.abs(t - nowDay);
          var c = t <= nowDay ? pastColor(t) : GREY.clone().multiplyScalar(Math.max(0.4, 0.9 - gap * 0.05));
          c.multiplyScalar(strength); col.push(c.r, c.g, c.b);
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      // sizeAttenuation:false keeps every dot the same small size on screen, so a dot
      // that passes right by the camera never balloons into a giant circle
      var px = size * Math.min(window.devicePixelRatio || 1, 2);
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: px, sizeAttenuation: false, map: dotTex, vertexColors: true, transparent: true, depthWrite: false })));
    }
    if (S.showRouteDots){
      marks(function(h){ return h !== 0 && h % 3 === 0; }, 4, 0.9);   // small dot every 3 hours (size in pixels)
      marks(function(h){ return h === 0; }, 7, 1.1);                    // slightly bigger dot at each midnight
    }

    // --- the glider, drawn like the logo: a flat cream dart with a notched
    //     tail, one shaded inner fold, and a thin accent edge. Unlit, so it
    //     stays as flat and graphic as the mark itself.
    var N = [0, 0, 1.3], L = [-0.95, 0.1, -0.85], R = [0.95, 0.1, -0.85], C = [0, 0.02, -0.38];
    var F = [-0.34, 0.06, -0.46], K = [0, -0.26, -0.62];
    var WHITE = [1, 0.99, 0.96], FOLD = [0.9, 0.885, 0.84];
    var tris = [
      [N, L, C, WHITE], [N, C, R, WHITE],       // the two wings
      [N, C, F, FOLD],                            // the inner fold, as in the logo
      [N, C, K, FOLD]                             // keel underneath
    ];
    var pPos = [], pCol = [];
    tris.forEach(function(tr){
      for (var v = 0; v < 3; v++){
        var p = tr[v].slice();
        if (tr[3] === FOLD && tr !== tris[3]) p[1] += 0.02; // lift the fold off the wing
        pPos.push(p[0], p[1], p[2]); pCol.push(tr[3][0], tr[3][1], tr[3][2]);
      }
    });
    var planeGeo = new THREE.BufferGeometry();
    planeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
    planeGeo.setAttribute('color', new THREE.Float32BufferAttribute(pCol, 3));
    var plane = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
    var outline = [N, L, L, C, C, R, R, N];
    var edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute([].concat.apply([], outline), 3));
    plane.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: ACCENT, fog: false })));
    plane.scale.setScalar(0.6);
    scene.add(plane);
    var planeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xF0EDE3, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending }));
    planeGlow.scale.set(1.6, 1.6, 1);
    // (the glow behind the plane is no longer added: it read as a round disc)

    // --- white clouds: a sea below flight level, a few far off to the sides
    //     (never under the plane, so the glider always reads against clear sky)
    function puffyTexture(){
      var c = document.createElement('canvas'); c.width = 256; c.height = 128;
      var g = c.getContext('2d');
      [[128, 80, 46], [84, 86, 34], [172, 86, 36], [108, 58, 34], [150, 60, 30], [56, 94, 22], [202, 94, 22]].forEach(function(b){
        var grd = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
        grd.addColorStop(0, 'rgba(255,255,255,1)');
        grd.addColorStop(0.62, 'rgba(255,255,255,0.92)');
        grd.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grd; g.fillRect(0, 0, 256, 128);
      });
      return whiteTexture(c);
    }
    var puffyTex = puffyTexture();
    var PALETTE = S.cloudColors;
    var clouds = [];
    var cloudSpan = (DAYS + 2) * DAY;
    var seed = 7;
    function rnd(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var i = 0; i < S.cloudCount; i++){
      var z = 8 - rnd() * cloudSpan;
      route(-z / DAY, tmp);
      // most clouds sit to the right of the route, out from behind the text column,
      // where the darker reading backdrop would otherwise turn them into grey smudges
      var side = rnd() < S.cloudsOnRight ? 1 : -1;
      var low = rnd() < 0.8;
      var x = tmp.x + side * (low ? 4.5 + rnd() * 20 : 10 + rnd() * 14);
      var y = low ? -2.6 - rnd() * 2.6 : -1 + rnd() * 3;
      var size = 4 + rnd() * 6;
      var m = new THREE.SpriteMaterial({ map: puffyTex, color: PALETTE[Math.floor(rnd() * PALETTE.length)], transparent: true, depthWrite: false, fog: false, opacity: 0 });
      var sp = new THREE.Sprite(m);
      sp.scale.set(size, size * 0.5, 1);
      sp.position.set(x, y, z);
      // solid enough that the coloured sky doesn't show through and tint them
      sp.userData.base = S.cloudOpacity * (low ? 0.9 + rnd() * 0.1 : 0.7 + rnd() * 0.15);
      scene.add(sp); clouds.push(sp);
    }

    // --- day waypoint labels, set in the app's mono
    function labelSprite(text, color, height){
      var c = document.createElement('canvas');
      var g = c.getContext('2d');
      var font = '500 44px "JetBrains Mono", "SF Mono", Menlo, monospace';
      g.font = font;
      c.width = Math.ceil(g.measureText(text).width) + 16; c.height = 64;
      g.font = font; g.fillStyle = color; g.textBaseline = 'middle';
      g.fillText(text, 8, 34);
      var tex = new THREE.CanvasTexture(c);
      tex.minFilter = THREE.LinearFilter;
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      s.scale.set(height * c.width / c.height, height, 1);
      s.center.set(0, 0);
      return s;
    }
    var labels = [];
    var loopRunning = false;
    function placeLabels(){
      for (var d = 0; d < DAYS; d++){
        var date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (d - PAST));
        var isToday = d === PAST;
        var text = (isToday ? 'today \u00B7 ' : '') + DOW[date.getDay()] + ' \u00B7 ' + MON[date.getMonth()] + ' ' + date.getDate();
        var color = isToday ? '#FFFFFF' : (d < PAST ? 'rgba(255,214,170,0.9)' : 'rgba(228,231,252,0.92)');
        var s = labelSprite(text, color, 0.3);
        route(d, tmp);
        s.position.set(tmp.x + 0.25, tmp.y + 0.3, tmp.z);
        scene.add(s); labels.push(s);
      }
      if (!loopRunning) renderOnce();
    }

    var capEl = document.getElementById('flight-now');
    if (capEl){
      var hh = now.getHours(), mm = now.getMinutes();
      var h12 = hh % 12 || 12;
      capEl.textContent = NOW_LABEL + ' \u00B7 ' + DOW[now.getDay()] + ' ' + MON[now.getMonth()] + ' ' + now.getDate() + ', ' + h12 + ':' + (mm < 10 ? '0' : '') + mm + (hh >= 12 ? 'pm' : 'am');
    }

    var mouse = { x: 0, y: 0 }, look = { x: 0, y: 0 };
    var travel = 0, travelTarget = 0;
    var lateral = 2;

    function onMove(e){
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }
    function onScroll(){
      // the whole page is one week of flying
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      travelTarget = Math.min(1, window.scrollY / max) * 7;
      if (!loopRunning) { travel = travelTarget; renderOnce(); }
    }
    function resize(){
      var w = window.innerWidth, h = window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w / h < 1 ? 70 : 55;
      // wide screens: the plane flies in the open space lower right; phones: centred
      lateral = w > 900 ? 2.3 : 0;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (!loopRunning) renderOnce();
    }

    var up = new THREE.Vector3(0, 1, 0), fwd = new THREE.Vector3(), left = new THREE.Vector3();
    var rollAt = null;
    window.glideRoll = function(){ if (loopRunning && rollAt === null) rollAt = clock.getElapsedTime(); };
    function place(t){
      look.x += (mouse.x - look.x) * 0.04;
      look.y += (mouse.y - look.y) * 0.04;
      travel += (travelTarget - travel) * 0.07;

      var d = nowDay + travel;
      route(d, tmp); route(d + 0.03, tmp2);
      fwd.subVectors(tmp2, tmp).normalize();
      left.crossVectors(up, fwd).normalize();

      // the plane: on the route, nose along it, banking into the curve
      plane.position.copy(tmp);
      plane.position.y += Math.sin(t * 1.3) * 0.06;
      plane.lookAt(tmp2.x, tmp2.y + Math.sin(t * 1.3 + 0.6) * 0.06, tmp2.z);
      var bank = THREE.MathUtils.clamp(Math.sin(d * 0.8) * 3.2 * 0.64 * 0.22, -0.5, 0.5);
      // the pointer steers: the glider drifts and leans toward where you are
      plane.position.addScaledVector(left, -look.x * 0.55);
      plane.position.y += -look.y * 0.3;
      // a finished task earns a victory roll
      var roll = 0;
      if (rollAt !== null){
        var ru = (t - rollAt) / 0.9;
        if (ru >= 1) rollAt = null;
        else roll = (1 - Math.pow(1 - ru, 3)) * Math.PI * 2;
      }
      plane.rotateZ(bank - look.x * 0.4 + Math.sin(t * 0.9) * 0.05 + roll);
      planeGlow.position.copy(plane.position);

      // chase camera: behind, above, and to the left, so the plane sits lower right
      camera.position.copy(tmp)
        .addScaledVector(fwd, -6.5)
        .addScaledVector(left, lateral + look.x * 0.5)
        .add(new THREE.Vector3(0, 1.7 - look.y * 0.35, 0));
      var target = camera.position.clone().addScaledVector(fwd, 12).add(new THREE.Vector3(0, -0.6, 0));
      camera.lookAt(target);

      // sun stays pinned to the view, upper right; clouds drift past on the wind
      sunCore.position.copy(camera.position).addScaledVector(fwd, 80).addScaledVector(left, -30 - lateral * 2).add(new THREE.Vector3(0, 2.5, 0));
      sunGlow.position.copy(sunCore.position);
      sunHalo.position.copy(sunCore.position);
      var breathe = 1 + Math.sin(t * 0.5) * 0.03;
      sunHalo.scale.set(34 * breathe, 34 * breathe, 1);
      for (var i = 0; i < clouds.length; i++){
        var c = clouds[i];
        if (loopRunning) c.position.z += 0.014;
        if (c.position.z > camera.position.z + 4) c.position.z -= cloudSpan;
        // fade in from the distance, fade out just before passing the camera
        var dist = camera.position.z - c.position.z;
        var fade = Math.min(1, Math.max(0, (75 - dist) / 25)) * Math.min(1, Math.max(0, (dist - 1.5) / 5));
        c.material.opacity = c.userData.base * fade;
      }
      for (var li = 0; li < labels.length; li++){
        var ld = camera.position.z - labels[li].position.z;
        labels[li].material.opacity = Math.min(1, Math.max(0, (ld - 4) / 6));
      }
    }
    function renderOnce(){ place(0); renderer.render(scene, camera); }

    window.addEventListener('resize', resize);
    resize();

    var frame, clock = new THREE.Clock();
    function loop(){
      frame = requestAnimationFrame(loop);
      place(clock.getElapsedTime());
      renderer.render(scene, camera);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    if (reduceMotion){
      renderOnce();
    } else {
      window.addEventListener('mousemove', onMove, { passive: true });
      loopRunning = true; loop();
      document.addEventListener('visibilitychange', function(){
        cancelAnimationFrame(frame);
        if (!document.hidden) loop();
      });
    }
    onScroll();

    if (S.showDayLabels) (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(placeLabels);
  })();
})();
