// Roman World History Timeline - search page (02/12/2026). Loads data/timeline.json (made by scripts\build_web.py).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var PAGE = 300, MAXSPAN = 25;
  var D, F = {}, rows = [], shown = 0;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var COLORS = {
    Conflict: '#f3d4cf', Disaster: '#f2e0c8', Serendipitous: '#d8ecd2', Games: '#d6e4f2', Ruler: '#ecdcc0', Consuls: '#e8e0d0', Person: '#efe3f3',
    Sky: '#dcdcf3', Constitution: '#f5e7b8', Religion: '#e9e2f5', Governor: '#e2ebd8'
  };

  function fold(s) { return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ylabel(y) { return y < 0 ? (-y) + ' BC' : 'AD ' + y; }
  function romanMonth(m, y) {
    if (m === 7) return y < -44 ? 'Quintilis' : 'Iulius';
    if (m === 8) return y < -8 ? 'Sextilis' : 'Augustus';
    return ['Ianuarius', 'Februarius', 'Martius', 'Aprilis', 'Maius', 'Iunius', '', '', 'September', 'October', 'November', 'December'][m - 1];
  }
  // "753 BC", "AD 79", "79", "-753", "79 AD", "753bc" -> number (negative = BC)
  function parseYear(s) {
    s = (s || '').trim().toLowerCase().replace(/\./g, '');
    if (!s) return null;
    var m = s.match(/^(ad\s*)?(-?\d{1,4})\s*(bc|bce|ad|ce)?$/);
    if (!m) return NaN;
    var n = parseInt(m[2], 10);
    if (m[3] === 'bc' || m[3] === 'bce') n = -Math.abs(n);
    return n;
  }
  function get(e, f) { return e[F[f]]; }
  function lk(kind, i) { return D.lookups[kind][i] || ''; }

  // yearly festivals of a month, from data/festivals.json: [name, date, summary, first year, last year]
  function festivals(y, m) {
    return ((D.fest || {})[m] || []).filter(function (f) { return y >= f[3] && y <= f[4]; });
  }
  function festRow(y, m) {
    var f = m ? festivals(y, m) : [];
    if (!f.length) return '';
    var n = f.slice(0, 4).map(function (x) { return esc(x[0]); }).join(', ');
    return '<tr class="fest"><td class="when"></td><td colspan="3"><details><summary><b>Festivals this month (' + f.length + '):</b> ' + n + (f.length > 4 ? ' and ' + (f.length - 4) + ' more' : '') +
      '</summary>' + festList(f) + '</details></td></tr>';
  }
  function festList(f) {
    return '<ul>' + f.map(function (x) { return '<li><b>' + esc(x[0]) + '</b>, ' + esc(x[1]) + '. ' + esc(x[2]) + '</li>'; }).join('') + '</ul>';
  }

  function load() {
    Promise.all([fetch('data/timeline.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }),
      fetch('data/festivals.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).catch(function () { return {}; })]).then(function (both) {
      var d = both[0];
      D = d; D.fest = both[1];
      d.fields.forEach(function (f, i) { F[f] = i; });
      var counts = {};
      d.events.forEach(function (e) { if (!get(e, 'cont')) counts[get(e, 'cls')] = (counts[get(e, 'cls')] || 0) + 1; });
      var order = d.lookups.cls.map(function (c, i) { return [c, i]; }).filter(function (x) { return x[0]; })
        .sort(function (a, b) { return a[0].localeCompare(b[0]); });
      order.forEach(function (x) {
        var o = document.createElement('option'); o.value = x[1]; o.textContent = x[0] + ' (' + (counts[x[1]] || 0) + ')';
        $('cls').appendChild(o);
      });
      // each event's search text, built once
      d.events.forEach(function (e) {
        e.push(fold([get(e, 'name'), get(e, 'notes'), get(e, 'loc'), get(e, 'modern'), lk('prov', get(e, 'prov')),
          lk('cls', get(e, 'cls')), lk('cat', get(e, 'cat')), lk('typ', get(e, 'type')), get(e, 'asrc')].join(' ')));
      });
      F.text = d.fields.length;
      $('go').disabled = false;
      fromUrl();
      search();
    }).catch(function (err) { $('state').textContent = 'Could not load the timeline data: ' + err; });
  }

  function fromUrl() {
    var p = new URLSearchParams(location.search);
    if (p.get('embed') === '1') document.body.classList.add('embed');      // inside the Squarespace page: no title
    if (p.get('q')) $('q').value = p.get('q');
    if (p.get('from')) $('from').value = p.get('from');
    if (p.get('to')) $('to').value = p.get('to');
    if (p.get('festivals') === '1') $('fest').checked = true;
    if (p.get('kind')) {
      var i = D.lookups.cls.indexOf(p.get('kind'));
      if (i >= 0) $('cls').value = i;
    }
  }

  function search(ev) {
    if (ev) ev.preventDefault();
    var words = fold($('q').value).split(/\s+/).filter(Boolean);
    var from = parseYear($('from').value), to = parseYear($('to').value);
    if (Number.isNaN(from) || Number.isNaN(to)) { $('state').textContent = 'Please give years like "216 BC", "AD 79" or "-216".'; return; }
    var cls = $('cls').value, conf = $('conf').value, cont = $('cont').checked;
    var confI = conf ? D.lookups.conf.indexOf(conf) : -1;
    rows = D.events.filter(function (e) {
      if (from !== null && get(e, 'year') < from) return false;
      if (to !== null && get(e, 'year') > to) return false;
      if (cls !== '' && get(e, 'cls') !== +cls) return false;
      if (confI >= 0 && get(e, 'conf') !== confI) return false;
      if (!cont && get(e, 'cont')) return false;
      var t = e[F.text];
      for (var i = 0; i < words.length; i++) if (t.indexOf(words[i]) < 0) return false;
      return true;
    });
    var span = (from !== null && to !== null) ? to - from : Infinity;
    var everyMonth = $('months').checked && span <= MAXSPAN && span >= 0;
    if (everyMonth) rows = withEmptyMonths(rows, from, to);
    shown = 0;
    $('rows').innerHTML = '';
    var n = rows.filter(function (r) { return !r.empty; }).length;
    $('state').textContent = n.toLocaleString() + ' event' + (n === 1 ? '' : 's') + ' of ' +
      D.events.filter(function (e) { return !get(e, 'cont'); }).length.toLocaleString() + ' match' +
      ($('months').checked && !everyMonth ? '. (Every month is shown only when From and To are set and no more than ' + MAXSPAN + ' years apart.)' : '.');
    var u = new URLSearchParams();
    if (document.body.classList.contains('embed')) u.set('embed', '1');
    if ($('q').value) u.set('q', $('q').value);
    if ($('from').value) u.set('from', $('from').value);
    if ($('to').value) u.set('to', $('to').value);
    if (cls !== '') u.set('kind', D.lookups.cls[+cls]);
    if ($('fest').checked) u.set('festivals', '1');
    try { history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); } catch (err) { }
    more();
  }

  function withEmptyMonths(list, from, to) {
    var by = {};
    list.forEach(function (e) { var k = get(e, 'year') + '_' + get(e, 'month'); (by[k] = by[k] || []).push(e); });
    var out = [];
    for (var y = from; y <= to; y++) {
      if (y === 0) continue;
      for (var m = 0; m <= 12; m++) {
        var k = y + '_' + m;
        if (by[k]) out = out.concat(by[k]);
        else if (m > 0) out.push({ empty: true, year: y, month: m });
      }
    }
    return out;
  }

  function more() {
    var tb = $('rows'), html = [], last = shown ? yearOf(rows[shown - 1]) : null;
    var end = Math.min(rows.length, shown + PAGE);
    for (var i = shown; i < end; i++) {
      var r = rows[i], y = yearOf(r);
      if (y !== last) {
        var ru = D.rulers[String(y)];
        var co = (D.consuls || {})[String(y)];
        var tp = (D.tribpot || {})[String(y)];
        html.push('<tr class="yh"><td colspan="4">' + ylabel(y) + ' <span class="sub">' + esc(ru != null ? lk('ruler', ru) : '') +
          (co ? (ru != null ? ' &middot; ' : '') + 'Consuls: ' + esc(co) : '') +
          (tp ? ((ru != null || co) ? ' &middot; ' : '') + 'Tribunician power: ' + esc(tp) : '') + '</span></td></tr>');
        last = y;
      }
      html.push(r.empty ? emptyRow(r) : eventRow(r, i));
      var nx = rows[i + 1];
      if ($('fest').checked && (!nx || yearOf(nx) !== y || monthOf(nx) !== monthOf(r))) html.push(festRow(y, monthOf(r)));
    }
    tb.insertAdjacentHTML('beforeend', html.join(''));
    shown = end;
    $('more').hidden = shown >= rows.length;
  }
  function yearOf(r) { return r.empty ? r.year : get(r, 'year'); }
  function monthOf(r) { return r.empty ? r.month : get(r, 'month'); }

  function when(y, m) {
    if (!m) return '<span class="unk">Month unknown</span>';
    var moon = D.moons[y + '_' + m];
    var rm = romanMonth(m, y);
    return esc(rm) + (rm !== MONTHS[m - 1] ? '<div class="sub">' + MONTHS[m - 1] + '</div>' : '');
  }
  function emptyRow(r) {
    var moon = D.moons[r.year + '_' + r.month] || ['', ''];
    return '<tr class="empty"><td class="when">' + when(r.year, r.month) + '</td><td colspan="3">' +
      (moon[0] ? 'Full moon ' + esc(moon[0]) + ' ' + MONTHS[r.month - 1] : '') +
      (moon[1] ? (moon[0] ? '; n' : 'N') + 'ew moon ' + esc(moon[1]) + ' ' + MONTHS[r.month - 1] : '') + '</td></tr>';
  }
  function eventRow(e, i) {
    var c = lk('cls', get(e, 'cls'));
    var place = get(e, 'loc') || get(e, 'modern') || (c === 'Ruler' ? '' : lk('prov', get(e, 'prov')));
    return '<tr class="hit' + (get(e, 'cont') ? ' cont' : '') + '" data-i="' + i + '"><td class="when">' + when(get(e, 'year'), get(e, 'month')) +
      '</td><td>' + esc(get(e, 'name')) + '</td><td><span class="tag" style="background:' + (COLORS[c] || '#eee') + '">' + esc(c) +
      '</span></td><td class="place">' + esc(place) + '</td></tr>';
  }

  function details(e) {
    var p = [], y = get(e, 'year'), m = get(e, 'month');
    function add(label, v) { if (v) p.push('<p><b>' + label + ':</b> ' + v + '</p>'); }
    add('Notes', esc(get(e, 'notes')));
    add('When', esc(get(e, 'ylabel') || ylabel(y)) + (m ? ', ' + romanMonth(m, y) + ' (' + MONTHS[m - 1] + ')' : ''));
    add('Consuls for the year', esc((D.consuls || {})[String(y)]));
    add('Tribunician power in this year', esc((D.tribpot || {})[String(y)]));
    var cert = lk('cert', get(e, 'cert')), basis = get(e, 'basis');
    add('How the date is known', esc([cert, basis !== cert ? basis : ''].filter(Boolean).join('; ')));
    var moon = m ? D.moons[y + '_' + m] : null;
    if (moon) add('Moon that month', (moon[0] ? 'full moon ' + esc(moon[0]) : '') + (moon[1] ? (moon[0] ? '; ' : '') + 'new moon ' + esc(moon[1]) : '') + ' ' + MONTHS[m - 1]);
    var fe = m ? festivals(y, m) : [];
    if (fe.length) add('Festivals this month', esc(fe.map(function (x) { return x[0]; }).join(', ')));
    add('Type', esc([lk('cat', get(e, 'cat')), lk('typ', get(e, 'type'))].filter(Boolean).join(' - ')));
    var lat = get(e, 'lat'), lon = get(e, 'lon');
    var place = [get(e, 'loc'), get(e, 'modern'), lk('cls', get(e, 'cls')) === 'Ruler' ? '' : lk('prov', get(e, 'prov'))].filter(Boolean).join(' - ');
    if (place || lat) add('Place', esc(place) + (lat && lon ? ' <span class="lnk">(<a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=' +
      encodeURIComponent(lat) + '&mlon=' + encodeURIComponent(lon) + '#map=8/' + encodeURIComponent(lat) + '/' + encodeURIComponent(lon) + '">map</a>)</span>' : ''));
    add('Roman status', esc(lk('status', get(e, 'status'))));
    add('Ruling at Rome', esc(lk('ruler', get(e, 'ruler'))));
    add(lk('cls', get(e, 'cls')) === 'Serendipitous' ? 'Benefit to Rome (1-10)' : 'Effect on Roman Empire', esc(get(e, 'effect')));
    add('Deaths', esc(get(e, 'fatal')));
    add('Size', esc(get(e, 'mag')));
    add('Ancient sources', esc(get(e, 'asrc')));
    add('Modern sources', esc(get(e, 'msrc')));
    add('Confidence', esc(lk('conf', get(e, 'conf'))));
    return '<tr class="det"><td colspan="4">' + p.join('') + '</td></tr>';
  }

  $('rows').addEventListener('click', function (ev) {
    var tr = ev.target.closest('tr.hit');
    if (!tr) return;
    var nx = tr.nextElementSibling;
    if (nx && nx.classList.contains('det')) { nx.remove(); tr.classList.remove('open'); return; }
    tr.insertAdjacentHTML('afterend', details(rows[+tr.dataset.i]));
    tr.classList.add('open');
  });
  $('form').addEventListener('submit', search);
  $('more').addEventListener('click', more);
  ['cls', 'conf', 'cont', 'months', 'fest'].forEach(function (id) { $(id).addEventListener('change', function () { if (D) search(); }); });
  $('clear').addEventListener('click', function () {
    $('q').value = ''; $('from').value = ''; $('to').value = ''; $('cls').value = ''; $('conf').value = '';
    $('cont').checked = false; $('months').checked = false; $('fest').checked = false; search();
  });
  load();
})();
