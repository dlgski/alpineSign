// SquareSpace Footer Code Injection

(function () {
  'use strict';

  /* ---- Config ---- */
  var RECIPIENT = 'info@alpinesignco.com';

  /* ---- State ---- */
  var step = 0; // 0 = closed, 1-3 = questions, 4 = thank you
  var data = { company:'', name:'', email:'', phone:'', size:'', at:'' };

  /* ---- Elements ---- */
  var quiz    = document.getElementById('quiz');
  var bar     = document.getElementById('q-bar');
  var stage   = document.getElementById('q-stage');
  var foot    = document.getElementById('q-foot');
  var nextBtn = document.getElementById('q-next');

  /* ---- Nav stuck ---- */
  var nav = document.getElementById('nav');
  window.addEventListener('scroll', function () {
    nav.classList.toggle('stuck', window.scrollY > 60);
  }, { passive: true });

  /* ---- Hero parallax ---- */
  var heroPh = document.getElementById('hero-photo');
  setTimeout(function () { heroPh.classList.add('in'); }, 80);

  /* ---- Scroll reveal ---- */
  var rvEls = document.querySelectorAll('.rv');
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('vis'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  rvEls.forEach(function (el) { obs.observe(el); });

  /* ---- Quiz open/close ---- */
  document.querySelectorAll('.js-open-quiz').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); openQuiz(); });
  });
  document.getElementById('q-close').addEventListener('click', closeQuiz);
  document.getElementById('q-done').addEventListener('click', closeQuiz);

  function openQuiz() {
    quiz.classList.add('open');
    document.body.style.overflow = 'hidden';
    goTo(1);
  }
  function closeQuiz() {
    quiz.classList.remove('open');
    document.body.style.overflow = '';
    // reset after fade
    setTimeout(resetQuiz, 450);
  }
  function resetQuiz() {
    step = 0;
    data = { company:'', name:'', email:'', phone:'', size:'', at:'' };
    document.getElementById('q1').value = '';
    document.getElementById('q2-name').value = '';
    document.getElementById('q2-email').value = '';
    document.getElementById('q2-phone').value = '';
    document.querySelectorAll('.size-opt').forEach(function (o) { o.classList.remove('picked'); });
    hideAllPanels();
  }

  /* ---- Navigation ---- */
  function goTo(n) {
    var prev = document.querySelector('.q-panel.in');
    if (prev) { prev.classList.remove('in'); prev.classList.add('out'); setTimeout(function () { prev.classList.remove('out'); }, 520); }

    step = n;
    var id = n === 4 ? 'qp-ty' : 'qp-' + n;
    var panel = document.getElementById(id);
    setTimeout(function () {
      panel.classList.add('in');
      var first = panel.querySelector('input');
      if (first) setTimeout(function () { first.focus(); }, 80);
    }, 60);

    if (n === 4) {
      bar.style.width = '100%';
      foot.style.display = 'none';
    } else {
      bar.style.width = (n / 3 * 100) + '%';
      foot.style.display = 'flex';
      nextBtn.innerHTML = (n === 3 ? 'Submit' : 'Continue') +
        '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
  }

  function hideAllPanels() {
    document.querySelectorAll('.q-panel').forEach(function (p) { p.classList.remove('in','out'); });
  }

  function advance() {
    if (step === 4) return;
    if (!validate()) return;
    collect();
    if (step < 3) { goTo(step + 1); }
    else { submitQuiz(); }
  }

  /* ---- Validation ---- */
  function validate() {
    if (step === 1) {
      var v = document.getElementById('q1').value.trim();
      if (!v) { shake(document.getElementById('q1')); return false; }
    }
    if (step === 2) {
      var n2 = document.getElementById('q2-name').value.trim();
      var em = document.getElementById('q2-email').value.trim();
      if (!n2) { shake(document.getElementById('q2-name')); return false; }
      if (!em || !em.includes('@')) { shake(document.getElementById('q2-email')); return false; }
    }
    if (step === 3) {
      if (!data.size) { shake(document.getElementById('size-grid')); return false; }
    }
    return true;
  }

  function collect() {
    if (step === 1) data.company = document.getElementById('q1').value.trim();
    if (step === 2) {
      data.name  = document.getElementById('q2-name').value.trim();
      data.email = document.getElementById('q2-email').value.trim();
      data.phone = document.getElementById('q2-phone').value.trim();
    }
  }

  function shake(el) {
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = 'shake 0.4s ease';
  }

  /* ---- Size selection ---- */
  document.getElementById('size-grid').addEventListener('click', function (e) {
    var opt = e.target.closest('.size-opt');
    if (!opt) return;
    document.querySelectorAll('.size-opt').forEach(function (o) { o.classList.remove('picked'); });
    opt.classList.add('picked');
    data.size = opt.dataset.v;
  });

  /* ---- Submit ---- */
  function submitQuiz() {
    data.at = new Date().toISOString();

    // Persist locally
    var saved = JSON.parse(localStorage.getItem('asc_leads') || '[]');
    saved.push({ company:data.company, name:data.name, email:data.email, phone:data.phone, size:data.size, at:data.at });
    localStorage.setItem('asc_leads', JSON.stringify(saved));

    var sub  = encodeURIComponent('New Sign Inquiry — ' + data.company);
    var body = encodeURIComponent(
      'New project inquiry from alpinesignco.com\n' +
      '─────────────────────────────────────────\n\n' +
      'Company:      ' + data.company          + '\n' +
      'Contact name: ' + data.name             + '\n' +
      'Email:        ' + data.email            + '\n' +
      'Phone:        ' + (data.phone || 'N/A') + '\n' +
      'Sign size:    ' + data.size             + '\n\n' +
      'Submitted:    ' + data.at               + '\n' +
      '─────────────────────────────────────────\n\n' +
      'NOTE: If you have a logo file, please attach it to this email.'
    );
    window.open('mailto:' + RECIPIENT + '?subject=' + sub + '&body=' + body);

    goTo(4);
  }

  /* ---- Enter key ---- */
  document.addEventListener('keydown', function (e) {
    if (!quiz.classList.contains('open')) return;
    if (e.key === 'Escape') { closeQuiz(); return; }
    if (e.key === 'Enter') {
      if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') return;
      e.preventDefault();
      if (step > 0 && step < 4) advance();
    }
  });

  nextBtn.addEventListener('click', advance);

  /* ---- Contact form ---- */
  document.getElementById('contact-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(this);
    var sub  = encodeURIComponent('Contact — ' + (fd.get('name') || 'Website'));
    var body = encodeURIComponent(
      'Name:         ' + fd.get('name')         + '\n' +
      'Email:        ' + fd.get('email')        + '\n' +
      'Phone:        ' + (fd.get('phone') || 'N/A') + '\n' +
      'Date Needed:  ' + (fd.get('date_needed') || 'N/A') + '\n\n' +
      fd.get('message')
    );
    window.open('mailto:' + RECIPIENT + '?subject=' + sub + '&body=' + body);
    document.getElementById('cf-ok').style.display = 'block';
    this.reset();
  });

  /* ---- Export helper (open browser console and call exportLeads()) ---- */
  window.exportLeads = function () {
    var leads = JSON.parse(localStorage.getItem('asc_leads') || '[]');
    if (!leads.length) { alert('No leads stored yet.'); return; }
    var headers = ['Company','Name','Email','Phone','Size','Submitted'];
    var rows = [headers].concat(leads.map(function (l) {
      return [l.company, l.name, l.email, l.phone, l.size, l.at];
    }));
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + (c||'').replace(/"/g,'""') + '"'; }).join(',');
    }).join('\n');
    var blob = new Blob([csv], { type:'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'alpine-sign-leads.csv';
    a.click();
  };

})();
