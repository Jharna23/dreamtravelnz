// Dream Travel & Tours — shared site script

document.addEventListener('DOMContentLoaded', function () {

  /* Mobile sidebar toggle */
  var sidebar = document.querySelector('.sidebar');
  var menuBtn = document.querySelector('.mobile-topbar button');
  var overlay = document.querySelector('.sidebar-overlay');
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
  }
  function openSidebar() {
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('show');
  }
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', function () {
      if (sidebar.classList.contains('open')) closeSidebar();
      else openSidebar();
    });
  }
  if (overlay) overlay.addEventListener('click', closeSidebar);
  document.querySelectorAll('.sidebar-nav a').forEach(function (link) {
    link.addEventListener('click', closeSidebar);
  });

  /* Back to top button */
  var backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 500) backToTop.classList.add('show');
      else backToTop.classList.remove('show');
    });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* FAQ accordion */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var question = item.querySelector('.faq-question');
    var answer = item.querySelector('.faq-answer');
    if (!question || !answer) return;
    question.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (openItem) {
        if (openItem !== item) {
          openItem.classList.remove('open');
          openItem.querySelector('.faq-answer').style.maxHeight = null;
        }
      });
      if (isOpen) {
        item.classList.remove('open');
        answer.style.maxHeight = null;
      } else {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* Homepage finder widget: tab toggle + searchable destination + WhatsApp search */
  var finderTabs = document.querySelector('.finder-tabs');
  var searchBtn = document.getElementById('finderSearchBtn');
  var finderDestination = document.getElementById('finderDestination');
  var finderDates = document.getElementById('finderDates');
  var finderTravellers = document.getElementById('finderTravellers');
  var finderBudget = document.getElementById('finderBudget');
  var finderSuggestions = document.getElementById('finderSuggestions');

  var destinationList = [
    'Bali, Indonesia', 'Bangkok & Phuket, Thailand', 'Singapore', 'Jaipur, India',
    'Sri Lanka', 'Fiji Islands', 'Queenstown, New Zealand', 'Sydney, Australia',
    'Dubai, UAE', 'Jeddah & Makkah, Saudi Arabia', 'Paris, France', 'Rome, Italy',
    'Maldives', 'Istanbul, Turkey'
  ];

  function formatFinderDate(isoDate) {
    if (!isoDate) return '';
    var parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  if (finderDestination && finderSuggestions) {
    var highlightedIndex = -1;

    function renderSuggestions(query) {
      var q = query.trim().toLowerCase();
      var matches = q ? destinationList.filter(function (d) { return d.toLowerCase().indexOf(q) !== -1; }) : destinationList;
      highlightedIndex = -1;
      finderSuggestions.innerHTML = '';
      if (matches.length === 0) {
        finderSuggestions.innerHTML = '<div class="no-match">No destinations match "' + query + '"</div>';
      } else {
        matches.slice(0, 8).forEach(function (dest) {
          var opt = document.createElement('button');
          opt.type = 'button';
          opt.innerHTML = '<i class="fa-solid fa-location-dot"></i>' + dest;
          opt.addEventListener('click', function () {
            finderDestination.value = dest;
            hideSuggestions();
            updateFinderSearchLink();
          });
          finderSuggestions.appendChild(opt);
        });
      }
      finderSuggestions.classList.add('show');
    }
    function hideSuggestions() {
      finderSuggestions.classList.remove('show');
    }
    finderDestination.addEventListener('focus', function () { renderSuggestions(finderDestination.value); });
    finderDestination.addEventListener('input', function () { renderSuggestions(finderDestination.value); });
    finderDestination.addEventListener('keydown', function (e) {
      var opts = finderSuggestions.querySelectorAll('button');
      if (!opts.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightedIndex = Math.min(highlightedIndex + 1, opts.length - 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightedIndex = Math.max(highlightedIndex - 1, 0);
      } else if (e.key === 'Enter' && highlightedIndex >= 0) {
        e.preventDefault();
        opts[highlightedIndex].click();
        return;
      } else if (e.key === 'Escape') {
        hideSuggestions();
        return;
      } else {
        return;
      }
      opts.forEach(function (o, i) { o.classList.toggle('highlighted', i === highlightedIndex); });
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.finder-field-autocomplete')) hideSuggestions();
    });
  }

  if (finderTabs && searchBtn) {
    var finderButtons = finderTabs.querySelectorAll('button');
    var finderIntros = {
      'Packages': "Hi, I'd like help finding a holiday package.",
      'Flights Only': "Hi, I'm looking for flights only (no package).",
      'Custom Trip': "Hi, I'd like to build a custom trip."
    };
    function currentTabLabel() {
      var active = finderTabs.querySelector('button.active') || finderButtons[0];
      return active ? active.textContent.trim() : 'Packages';
    }
    function updateFinderSearchLink() {
      var text = finderIntros[currentTabLabel()] || finderIntros['Packages'];
      var dest = finderDestination && finderDestination.value.trim();
      var dates = finderDates && formatFinderDate(finderDates.value);
      var travellers = finderTravellers && finderTravellers.value.trim();
      var budget = finderBudget && finderBudget.value.trim();
      if (dest) text += ' Destination: ' + dest + '.';
      if (dates) text += ' Dates: ' + dates + '.';
      if (travellers) text += ' Travellers: ' + travellers + '.';
      if (budget) text += ' Budget: ' + budget + '.';
      searchBtn.href = 'https://wa.me/64275540954?text=' + encodeURIComponent(text);
    }
    finderButtons.forEach(function (tab) {
      tab.addEventListener('click', function () {
        finderButtons.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        updateFinderSearchLink();
      });
    });
    [finderDestination, finderDates, finderTravellers, finderBudget].forEach(function (field) {
      if (field) field.addEventListener('input', updateFinderSearchLink);
    });
    updateFinderSearchLink();
  }

  /* Package / destination filter tabs */
  var filterTabs = document.querySelector('.filter-tabs');
  if (filterTabs) {
    var tabs = filterTabs.querySelectorAll('button');
    var items = document.querySelectorAll('[data-category]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        var filter = tab.getAttribute('data-filter');
        items.forEach(function (item) {
          if (filter === 'all' || item.getAttribute('data-category') === filter) {
            item.style.display = '';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /* Generic form "submit" handler (no backend — demo only) */
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var successEl = form.querySelector('.form-success');
      if (successEl) {
        successEl.style.display = 'block';
        setTimeout(function () { form.reset(); }, 100);
      }
    });
  });

  /* Contact page: "Send Message" builds a WhatsApp message and opens it */
  var contactForm = document.getElementById('contactWhatsappForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var get = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };
      var name = get('fullName');
      var email = get('email');
      var phone = get('phone');
      var pkg = get('package');
      var dates = get('dates');
      var travellers = get('travellers');
      var message = get('message');

      var lines = ['Hi, I\'d like to get in touch.'];
      if (name) lines.push('Name: ' + name);
      if (email) lines.push('Email: ' + email);
      if (phone) lines.push('Phone: ' + phone);
      if (pkg && pkg !== 'Not sure yet') lines.push('Interested Package: ' + pkg);
      if (dates) lines.push('Preferred Dates: ' + dates);
      if (travellers) lines.push('Travellers: ' + travellers);
      if (message) lines.push('Message: ' + message);

      var text = lines.join('\n');
      var waUrl = 'https://wa.me/64275540954?text=' + encodeURIComponent(text);

      var successEl = contactForm.querySelector('.form-success');
      if (successEl) successEl.style.display = 'block';

      window.open(waUrl, '_blank', 'noopener');
    });
  }

});
