/* OV cafe - shared renderer for the terms, refund and privacy pages.
   One file serves every cafe: the page type comes from window.LEGAL_PAGE,
   the cafe comes from ?c=<slug>. Text is the admin override when set,
   otherwise the plain default below (a starting point, not legal advice). */
(function () {
  var EXEC = 'https://script.google.com/macros/s/AKfycbyrxH2_sWNKb_nplalbF5HE44uepsJlbVN0JCQSgDTYsULvgk_8A-K_szLF_GJKHx2K/exec';
  var PAGE = window.LEGAL_PAGE || 'terms';

  var TITLES = {
    terms: 'الشروط والأحكام',
    refund: 'سياسة الاستبدال والإلغاء',
    privacy: 'سياسة الخصوصية'
  };

  var DEFAULTS = {
    terms: [
      'باستخدامك صفحة الطلب من الموبايل أو مسح رمز QR على الطاولة، انت موافق على الشروط دي.',
      'الطلب بيتسجل على رقم الطاولة اللي تختاره، والتأكيد النهائي بيتم من الكافيه. لو صنف خلص، الكافيه بيكلمك ويقترح بديل أو يلغي الصنف ويرجع قيمته.',
      'الأسعار المعروضة نهائية وشاملة ضريبة القيمة المضافة، ومكتوبة بعملة الكافيه.',
      'الدفع بيتم في الكافيه (كاش أو بطاقة أو أي وسيلة متاحة وقتها)، إلا لو الكافيه فعّل الدفع الإلكتروني.',
      'الكافيه مش مسؤول عن أي تأخير سببه مشكلة في الشبكة أو في الموبايل، وبيحاول يوصلك الطلب في أسرع وقت.',
      'ممنوع استخدام الصفحة في طلبات وهمية أو إزعاج الطاقم.',
      'أي خلاف بيتحل ودياً، والقانون المطبق هو قانون المملكة العربية السعودية.'
    ],
    refund: [
      'تقدر تلغي الطلب من غير أي رسوم طول ما الكافيه لسه ما بدأش تحضيره. بعد بدء التحضير، الإلغاء بيتوقف على موافقة الكافيه.',
      'لو الصنف وصل غلط أو ناقص أو مش مطابق للطلب، كلم الطاقم في نفس الجلسة وهنستبدله أو نرجّع قيمته.',
      'لو دفعت أونلاين واتلغى الطلب، المبلغ بيرجع لنفس وسيلة الدفع خلال 5 إلى 14 يوم عمل حسب البنك.',
      'لو دفعت في الكافيه، الاسترجاع بيتم كاش أو تحويل في نفس اليوم.',
      'الشكاوى بتتقدم على رقم التواصل أو الإيميل الموجودين تحت، وبنرد خلال 3 أيام عمل.'
    ],
    privacy: [
      'بنجمع أقل قدر من البيانات: رقم الطاولة، الأصناف اللي طلبتها، وقت الطلب، ورقم الموبايل لو انت اخترت برنامج الولاء أو حجز طاولة.',
      'بنستخدم البيانات عشان ننفذ الطلب، نحسب النقاط، ونحسّن المنيو والخدمة. مش بنبيع بياناتك لأي طرف.',
      'بيانات الدفع مش بتوصلنا ومش بتتخزن عندنا؛ بتتم عند مزود الدفع المرخص.',
      'بنحفظ سجل الطلبات للمحاسبة والالتزام الضريبي، وبعد كده بيتحفظ بشكل مجهول للإحصاءات.',
      'تقدر تطلب مسح رقمك ونقاطك في أي وقت من رقم التواصل الموجود تحت.',
      'الصفحة بتستخدم تخزين محلي في المتصفح لحفظ السلة والطلب لو النت فصل، ومفيش تتبع إعلاني.'
    ]
  };

  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function slug() {
    try {
      var m = new URLSearchParams(location.search);
      var s = (m.get('c') || '').trim().toLowerCase();
      if (s) { try { localStorage.setItem('ov_slug', s); } catch (e) {} return s; }
    } catch (e) {}
    try { return (localStorage.getItem('ov_slug') || '').trim().toLowerCase(); } catch (e) { return ''; }
  }

  function paragraphs(text, fallback) {
    var src = String(text || '').trim();
    if (!src) return fallback;
    var parts = src.split(/\n\s*\n|\r\n\s*\r\n/);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i].replace(/\s+/g, ' ').trim();
      if (t) out.push(t);
    }
    return out.length ? out : fallback;
  }

  var CSS = ''
    + '*{box-sizing:border-box}'
    + 'body{margin:0;background:#eef1ef;color:#16241c;font:400 15px/1.95 Cairo,Tahoma,system-ui,sans-serif;-webkit-text-size-adjust:100%}'
    + '.wrap{max-width:720px;margin:0 auto;padding:18px 16px 48px}'
    + '.top{display:flex;align-items:center;gap:10px;margin-bottom:14px}'
    + '.top a{display:inline-flex;align-items:center;gap:6px;color:#1d6b45;text-decoration:none;font-weight:700;font-size:14px}'
    + '.card{background:#fff;border-radius:18px;padding:22px 20px 26px;box-shadow:0 6px 24px rgba(16,40,28,.08)}'
    + 'h1{font-size:21px;font-weight:800;margin:0 0 4px}'
    + '.cafe{font-size:13.5px;color:#5d6f65;margin-bottom:18px}'
    + 'h2{font-size:15px;font-weight:800;margin:22px 0 6px}'
    + 'p{margin:0 0 12px}'
    + '.ids{margin-top:24px;padding-top:16px;border-top:1px solid #e4eae6;font-size:13px;color:#3f5249;line-height:1.9}'
    + '.ids b{font-weight:800;color:#16241c}'
    + '.ids a{color:#1d6b45;text-decoration:none}'
    + '.note{margin-top:18px;font-size:12px;color:#77877e}'
    + '.err{padding:14px;border-radius:12px;background:#fff4f2;color:#8a2c1c;font-size:14px}';

  function render(d) {
    var title = TITLES[PAGE] || TITLES.terms;
    var body = paragraphs(d && d[PAGE], DEFAULTS[PAGE] || []);
    var name = (d && d.name) || '';
    var html = '';
    html += '<div class="top"><a href="../?c=' + encodeURIComponent(slug()) + '">‹ رجوع للمنيو</a></div>';
    html += '<div class="card">';
    html += '<h1>' + esc(title) + '</h1>';
    html += '<div class="cafe">' + (name ? esc(name) : '') + '</div>';
    for (var i = 0; i < body.length; i++) html += '<p>' + esc(body[i]) + '</p>';
    var ids = [];
    if (name) ids.push('<b>' + esc(name) + '</b>');
    var line = [];
    if (d && d.cr) line.push('السجل التجاري ' + esc(d.cr));
    if (d && d.vat) line.push('الرقم الضريبي ' + esc(d.vat));
    if (line.length) ids.push(line.join(' · '));
    if (d && d.addr) ids.push(esc(d.addr));
    var cont = [];
    if (d && d.phone) cont.push('<a href="tel:' + esc(String(d.phone).replace(/[^0-9+]/g, '')) + '">' + esc(d.phone) + '</a>');
    if (d && d.email) cont.push('<a href="mailto:' + esc(d.email) + '">' + esc(d.email) + '</a>');
    if (cont.length) ids.push(cont.join(' · '));
    if (ids.length) html += '<div class="ids">' + ids.join('<br>') + '</div>';
    html += '<div class="note">الصفحة دي جزء من خدمة الطلب الإلكتروني في الكافيه.</div>';
    html += '</div>';
    document.getElementById('lg').innerHTML = html;
    try { document.title = title + (name ? ' - ' + name : ''); } catch (e) {}
  }

  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  var s = slug();
  if (!s) { render(null); return; }
  fetch(EXEC + '?api=legal&k=' + encodeURIComponent(s) + '&t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (j) { render(j && j.ok ? j : null); })
    .catch(function () { render(null); });
})();
