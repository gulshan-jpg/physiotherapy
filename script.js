/* ==========================================================================
   Dr. Girjanandan Jhariya — Clinic Interactions & Live Google Maps Schedule
   ========================================================================== */

(function () {
  'use strict';

  var WHATSAPP_NUMBER = '919165504935';
  var CLINIC_LABEL = 'Dr. Girjanandan Jhariya Physiotherapy Clinic, Butibori';

  // Exact Google Maps weekly OPD schedule (IST):
  // 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat
  var OPD_SCHEDULE = {
    0: { day: 'Sunday', open: 9, close: 17, label: '9 AM – 5 PM' },
    1: { day: 'Monday', open: 9, close: 20, label: '9 AM – 8 PM' },
    2: { day: 'Tuesday', open: 9, close: 17, label: '9 AM – 5 PM' },
    3: { day: 'Wednesday', open: 9, close: 20, label: '9 AM – 8 PM' },
    4: { day: 'Thursday', open: 9, close: 17, label: '9 AM – 5 PM' },
    5: { day: 'Friday', open: 9, close: 20, label: '9 AM – 8 PM' },
    6: { day: 'Saturday', open: 9, close: 17, label: '9 AM – 5 PM' }
  };

  function getIstParts() {
    var now = new Date();
    var utc = now.getTime() + now.getTimezoneOffset() * 60000;
    var ist = new Date(utc + 330 * 60000);
    return {
      dayIndex: ist.getDay(),
      hour: ist.getHours(),
      minute: ist.getMinutes()
    };
  }

  function formatCloseHour(h) {
    return h > 12 ? h - 12 + ' PM' : h + ' AM';
  }

  function updateClinicHoursStatus() {
    var ist = getIstParts();
    var todayInfo = OPD_SCHEDULE[ist.dayIndex];
    var nextInfo = OPD_SCHEDULE[(ist.dayIndex + 1) % 7];
    var isOpen = ist.hour >= todayInfo.open && ist.hour < todayInfo.close;

    var pill = document.getElementById('heroStatus');
    var label = document.getElementById('heroStatusText');
    var todayText = document.getElementById('todayHoursText');

    if (pill && label) {
      pill.classList.toggle('is-closed', !isOpen);
      if (isOpen) {
        label.textContent = 'Open today · Closes ' + formatCloseHour(todayInfo.close);
      } else if (ist.hour < todayInfo.open) {
        label.textContent = 'Closed · Opens 9 AM today';
      } else {
        label.textContent = 'Closed · Opens 9 AM ' + nextInfo.day.slice(0, 3);
      }
    }

    if (todayText) {
      todayText.textContent = todayInfo.day + ': ' + todayInfo.label;
    }

    document.querySelectorAll('[data-day]').forEach(function (row) {
      var d = parseInt(row.getAttribute('data-day'), 10);
      row.classList.toggle('today', d === ist.dayIndex);
    });
  }

  function buildWhatsAppLink(concern) {
    var message =
      'Hello Dr. Girjanandan Jhariya, I would like to book a physiotherapy consultation at your Butibori clinic' +
      (concern ? ' for: ' + concern : '') +
      '.';
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  /* ── WhatsApp Symptom Triage Selector ── */
  function setupSymptomIntake() {
    var grid = document.getElementById('symptomGrid');
    var selectedBox = document.getElementById('intakeSelected');
    var selectedLabel = document.getElementById('intakeSelectedLabel');
    var waLink = document.getElementById('intakeWaLink');
    var resetBtn = document.getElementById('intakeReset');

    if (!grid) return;
    var buttons = grid.querySelectorAll('.symptom-btn');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var concern = btn.getAttribute('data-concern') || btn.textContent.trim();
        var url = buildWhatsAppLink(concern);

        buttons.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        if (selectedLabel) selectedLabel.textContent = concern;
        if (waLink) waLink.setAttribute('href', url);
        if (selectedBox) selectedBox.classList.add('show');
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        buttons.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        if (selectedBox) selectedBox.classList.remove('show');
      });
    }
  }

  /* ── Conditions & Treatment Tabs ── */
  function setupTreatmentTabs() {
    var tabs = document.querySelectorAll('.tab-btn');
    var panels = document.querySelectorAll('.tab-panel');
    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var targetId = tab.getAttribute('data-tab');

        tabs.forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        panels.forEach(function (p) {
          p.classList.remove('active');
        });

        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        var activePanel = document.getElementById(targetId);
        if (activePanel) activePanel.classList.add('active');
      });
    });
  }

  /* ── Mobile Navigation Drawer ── */
  function setupMobileMenu() {
    var toggle = document.getElementById('menuToggle');
    var drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', function () {
      var open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ── Lazy Google Map Loader ── */
  function setupMapLoader() {
    var btn = document.getElementById('loadMapBtn');
    var frame = document.getElementById('mapFrame');
    if (!btn || !frame) return;

    btn.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.title = CLINIC_LABEL + ' — P-76, Opp. State Bank of India, MIDC, Butibori, Nagpur';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.src =
        'https://maps.google.com/maps?q=20.9302275,79.0022336+(Dr.+Girjanandan+Jhariya+Physiotherapy)&t=&z=15&ie=UTF8&iwloc=&output=embed';

      var extLink = document.createElement('a');
      extLink.href = 'https://maps.app.goo.gl/d2KpE2jevMM8twUF8';
      extLink.target = '_blank';
      extLink.rel = 'noopener noreferrer';
      extLink.className = 'map-ext-link';
      extLink.textContent = 'Open directly in Google Maps';

      frame.innerHTML = '';
      frame.appendChild(iframe);
      frame.appendChild(extLink);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateClinicHoursStatus();
    setInterval(updateClinicHoursStatus, 60000);
    setupSymptomIntake();
    setupTreatmentTabs();
    setupMobileMenu();
    setupMapLoader();
  });
})();
