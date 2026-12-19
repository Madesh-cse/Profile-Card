
    const defaults = {
      name: 'Madesh',
      role: 'Full-Stack Developer',
      bio: 'I build clear, useful digital experiences for the web.',
      email: 'madesh@example.com',
      skills: [
        { name: 'Next.js', description: 'Building fast, considered web experiences with a modern React framework.' },
        { name: 'TypeScript', description: 'Keeping application code clear, dependable and easy to evolve.' },
        { name: 'Python', description: 'Turning data and everyday tasks into useful, simple tools.' }
      ]
    };
    const root = document.documentElement;
    const page = document.getElementById('page');
    const themeToggle = document.getElementById('themeToggle');
    const themeLabel = document.getElementById('themeLabel');
    const themeIcon = document.getElementById('themeIcon');
    const availability = document.getElementById('availability');
    const availabilityText = document.getElementById('availabilityText');
    const workStatus = document.getElementById('workStatus');
    const emailLink = document.getElementById('emailLink');
    const copyButton = document.getElementById('copyButton');
    const editButton = document.getElementById('editButton');
    const resetButton = document.getElementById('resetButton');
    const toast = document.getElementById('toast');
    const themeButtons = [...document.querySelectorAll('.theme-toggle')];
    const skillView = document.getElementById('skillView');
    const profileView = document.getElementById('profileView');
    const contactModal = document.getElementById('contactModal');
    const editableFields = [
      document.getElementById('profileName'), document.getElementById('roleText'), document.getElementById('bioText'), emailLink,
      ...[0, 1, 2].flatMap(i => [document.getElementById(`skillName${i}`), document.getElementById(`skillDescription${i}`)])
    ];
    let toastTimer;
    let editing = false;

    function safeRead(key) {
      try { return localStorage.getItem(key); } catch (_) { return null; }
    }
    function safeWrite(key, value) {
      try { localStorage.setItem(key, value); return true; } catch (_) { return false; }
    }
    function safeRemove(key) {
      try { localStorage.removeItem(key); } catch (_) { /* Storage may be unavailable. */ }
    }
    function showToast(message) {
      toast.textContent = message;
      toast.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
    }
    function setTheme(theme, persist = true) {
      const dark = theme === 'dark';
      root.dataset.theme = dark ? 'dark' : 'light';
      themeButtons.forEach(button => {
        button.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
        button.setAttribute('aria-pressed', String(dark));
        const label = button.querySelector('span');
        if (label) label.textContent = dark ? 'Light' : 'Dark';
        const icon = button.querySelector('svg');
        if (icon) icon.innerHTML = dark
          ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
          : '<path d="M20.2 15.3A8.4 8.4 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z"/>';
      });
      document.querySelector('meta[name="theme-color"]').content = dark ? '#14110F' : '#FAF7F2';
      if (persist) safeWrite('madesh-theme', dark ? 'dark' : 'light');
    }
    const storedTheme = safeRead('madesh-theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : systemDark ? 'dark' : 'light', false);
    themeButtons.forEach(button => button.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')));

    function updateRuler() {
      const width = window.innerWidth;
      const maxWidth = 960;
      document.querySelectorAll('.ruler').forEach(ruler => {
        const scale = ruler.querySelector('.ruler-scale');
        const marker = ruler.querySelector('.ruler-marker');
        const scaleWidth = scale.getBoundingClientRect().width;
        marker.style.left = `${scale.offsetLeft + Math.min(width / maxWidth, 1) * scaleWidth}px`;
        marker.querySelector('span').textContent = `${width}px`;
      });
    }
    window.addEventListener('resize', updateRuler, { passive: true });
    updateRuler();

    function updateClock() {
      const now = new Date();
      document.getElementById('localTime').textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(now);
    }
    updateClock();
    setInterval(updateClock, 60000);

    function setAvailability(booked, persist = true) {
      availability.dataset.state = booked ? 'booked' : 'available';
      availabilityText.textContent = booked ? 'Booked' : 'Available';
      availability.setAttribute('aria-pressed', String(booked));
      availability.setAttribute('aria-label', `Availability status: ${booked ? 'booked' : 'available'}. Click to mark ${booked ? 'available' : 'booked'}.`);
      workStatus.textContent = booked ? 'CURRENTLY BOOKED' : 'OPEN TO WORK';
      const badge = document.getElementById('advisoryBadge');
      if (badge) {
        badge.dataset.state = booked ? 'booked' : 'available';
        badge.querySelector('span:last-child').textContent = booked ? 'Advisory closed' : 'Advisory open';
      }
      if (persist) safeWrite('madesh-availability', booked ? 'booked' : 'available');
    }
    setAvailability(safeRead('madesh-availability') === 'booked', false);
    availability.addEventListener('click', () => setAvailability(availability.dataset.state !== 'booked'));

    function setAccent(color, persist = true) {
      const valid = ['rust', 'forest', 'indigo', 'charcoal'].includes(color) ? color : 'rust';
      root.dataset.accent = valid;
      document.querySelectorAll('.swatch').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.color === valid)));
      if (persist) safeWrite('madesh-accent', valid);
    }
    setAccent(safeRead('madesh-accent') || 'rust', false);
    document.querySelectorAll('.swatch').forEach(button => button.addEventListener('click', () => setAccent(button.dataset.color)));

    function applyProfile(data) {
      const profile = { ...defaults, ...data };
      document.getElementById('profileName').textContent = profile.name || defaults.name;
      document.getElementById('roleText').textContent = profile.role || defaults.role;
      document.getElementById('bioText').textContent = profile.bio || defaults.bio;
      emailLink.textContent = profile.email || defaults.email;
      emailLink.href = `mailto:${profile.email || defaults.email}`;
      profile.skills = Array.isArray(profile.skills) ? profile.skills : defaults.skills;
      profile.skills.slice(0, 3).forEach((skill, index) => {
        const skillName = skill.name || defaults.skills[index].name;
        document.getElementById(`skillName${index}`).textContent = skillName;
        document.getElementById(`skillDescription${index}`).textContent = skill.description || defaults.skills[index].description;
        const row = document.getElementById(`skillDetail${index}`).closest('.skill-row');
        row.querySelector('.skill-toggle').setAttribute('aria-label', `Open ${skillName} skill detail`);
        row.querySelector('.skill-bar').setAttribute('aria-label', `${skillName} proficiency`);
      });
    }
    const savedProfile = safeRead('madesh-profile');
    if (savedProfile) {
      try { applyProfile(JSON.parse(savedProfile)); } catch (_) { applyProfile(defaults); }
    }
    function setEditMode(active) {
      editing = active;
      page.classList.toggle('edit-mode', active);
      editableFields.forEach(field => {
        field.contentEditable = String(active);
        field.setAttribute('aria-label', field.id === 'profileName' ? 'Name' : field.id === 'roleText' ? 'Professional role' : field.id === 'bioText' ? 'Short bio' : field.id === 'emailLink' ? 'Email address' : field.id.startsWith('skillName') ? 'Skill name' : 'Skill description');
        if (field === emailLink) field.removeAttribute('href');
      });
      editButton.textContent = active ? 'Save' : 'Edit';
      editButton.setAttribute('aria-pressed', String(active));
      resetButton.hidden = !active;
      if (!active) emailLink.href = `mailto:${emailLink.textContent.trim()}`;
    }
    function collectProfile() {
      const email = emailLink.textContent.trim();
      return {
        name: document.getElementById('profileName').textContent.trim(),
        role: document.getElementById('roleText').textContent.trim(),
        bio: document.getElementById('bioText').textContent.trim(),
        email,
        skills: [0, 1, 2].map(index => ({
          name: document.getElementById(`skillName${index}`).textContent.trim(),
          description: document.getElementById(`skillDescription${index}`).textContent.trim()
        }))
      };
    }
    const skillSpecs = [
      {
        suffix: ' & App Router', description: 'Focused on fast navigation, thoughtful server rendering and clear component boundaries.', proficiency: 88,
        stats: [{ value: 2, suffix: '+', label: 'Years experience' }, { value: 12, suffix: '', label: 'Projects shipped' }, { text: 'Next 15', label: 'Primary stack' }, { value: 40, suffix: '%', label: 'Fewer regressions' }],
        caseTitle: 'A faster product workspace', caseCopy: 'A focused application shell that made dense workflows easier to scan, navigate and maintain as the product grew.', tags: ['APP ROUTER', 'SERVER UI', 'ACCESSIBILITY'],
        deliverables: ['Map routes and content boundaries', 'Build responsive and accessible UI', 'Measure and tune loading performance']
      },
      {
        suffix: ' & Type Systems', description: 'Using expressive types to make the happy path clear and invalid states harder to represent.', proficiency: 82,
        stats: [{ value: 3, suffix: '+', label: 'Years experience' }, { value: 10, suffix: '', label: 'Projects shipped' }, { text: 'TS 5.x', label: 'Primary stack' }, { value: 40, suffix: '%', label: 'Fewer regressions' }],
        caseTitle: 'A safer data dashboard', caseCopy: 'Typed UI and API boundaries clarified complex data states and made feature changes easier to review with confidence.', tags: ['STRICT MODE', 'ZOD', 'REACT'],
        deliverables: ['Model domain data and UI states', 'Connect runtime validation to types', 'Add focused tests at key boundaries']
      },
      {
        suffix: ' & Automation', description: 'Practical scripting and services that turn repeatable manual work into dependable workflows.', proficiency: 76,
        stats: [{ value: 2, suffix: '+', label: 'Years experience' }, { value: 8, suffix: '', label: 'Projects shipped' }, { text: 'Python 3.12', label: 'Primary stack' }, { value: 35, suffix: '%', label: 'Time saved' }],
        caseTitle: 'A reliable reporting pipeline', caseCopy: 'A small automation service collected source data, checked quality and delivered consistent reports with clear failure handling.', tags: ['PYTHON 3', 'AUTOMATION', 'DATA'],
        deliverables: ['Identify repeatable workflow steps', 'Build and document a dependable script', 'Add validation, logs and handover notes']
      }
    ];
    let currentRoute = '';
    let activeSkill = 0;
    function navigate(route, replace = false) {
      const hash = `#${route}`;
      if (location.hash !== hash) {
        try {
          if (replace) history.replaceState(null, '', hash);
          else history.pushState(null, '', hash);
        } catch (_) { location.hash = hash; }
      }
      renderRoute(true);
    }
    function animateCounter(element) {
      const target = Number(element.dataset.count);
      const suffix = element.dataset.suffix;
      const start = performance.now();
      function tick(now) {
        const ratio = Math.min((now - start) / 720, 1);
        element.textContent = `${Math.round(target * (1 - Math.pow(1 - ratio, 3)))}${suffix}`;
        if (ratio < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    function renderSkill(index) {
      activeSkill = index;
      const spec = skillSpecs[index];
      const profile = collectProfile();
      const skill = profile.skills[index];
      const number = String(index + 1).padStart(2, '0');
      document.getElementById('skillCode').textContent = `Skill spec // ${number}`;
      document.getElementById('detailKicker').textContent = `${number} / Core practice`;
      document.getElementById('detailTitle').textContent = `${skill.name}${spec.suffix}`;
      document.getElementById('detailDescription').textContent = `${skill.description} ${spec.description}`;
      document.getElementById('caseTitle').textContent = spec.caseTitle;
      document.getElementById('caseCopy').textContent = spec.caseCopy;
      document.getElementById('caseTags').innerHTML = spec.tags.map(tag => `<li>${tag}</li>`).join('');
      document.getElementById('deliverables').innerHTML = spec.deliverables.map(item => `<li>${item}</li>`).join('');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('detailStats').innerHTML = spec.stats.map(stat => {
        if (stat.text) return `<div class="stat"><span class="stat-value">${stat.text}</span><span class="stat-label">${stat.label}</span></div>`;
        return `<div class="stat"><span class="stat-value" data-count="${stat.value}" data-suffix="${stat.suffix || ''}">${reduced ? stat.value : 0}${stat.suffix || ''}</span><span class="stat-label">${stat.label}</span></div>`;
      }).join('');
      const progress = document.getElementById('detailProgress');
      progress.classList.remove('is-filled');
      progress.style.setProperty('--level', `${spec.proficiency}%`);
      document.getElementById('detailProgressValue').textContent = `${spec.proficiency}%`;
      document.getElementById('detailProgressTrack').setAttribute('aria-label', `${skill.name} proficiency`);
      document.getElementById('detailProgressTrack').setAttribute('aria-valuenow', String(spec.proficiency));
      document.getElementById('previousSkill').disabled = index === 0;
      document.getElementById('nextSkill').disabled = index === skillSpecs.length - 1;
      document.title = `${skill.name} — Skill specification | Madesh`;
      if (!reduced) requestAnimationFrame(() => {
        progress.classList.add('is-filled');
        document.querySelectorAll('#detailStats [data-count]').forEach(animateCounter);
      });
      else progress.classList.add('is-filled');
    }
    function renderRoute(force = false) {
      let route = location.hash.slice(1) || 'profile';
      const match = route.match(/^skill-([1-3])$/);
      if (route !== 'profile' && !match) {
        route = 'profile';
        history.replaceState(null, '', '#profile');
      }
      if (!force && route === currentRoute) return;
      currentRoute = route;
      const isSkill = Boolean(match);
      profileView.hidden = isSkill;
      skillView.hidden = !isSkill;
      const visibleView = isSkill ? skillView : profileView;
      updateRuler();
      visibleView.classList.remove('is-entering');
      void visibleView.offsetWidth;
      visibleView.classList.add('is-entering');
      if (isSkill) {
        renderSkill(Number(match[1]) - 1);
        window.scrollTo(0, 0);
        requestAnimationFrame(() => document.getElementById('detailTitle').focus());
      } else {
        document.title = 'Madesh — Full-Stack Developer';
        window.scrollTo(0, 0);
        requestAnimationFrame(() => document.getElementById('profileName').focus());
      }
    }
    if (!location.hash) {
      try { history.replaceState(null, '', '#profile'); } catch (_) { location.hash = '#profile'; }
    }
    window.addEventListener('hashchange', () => renderRoute());
    window.addEventListener('popstate', () => renderRoute());
    renderRoute(true);
    editButton.addEventListener('click', () => {
      if (!editing) { setEditMode(true); document.getElementById('profileName').focus(); return; }
      const profile = collectProfile();
      if (!/^\S+@\S+\.\S+$/.test(profile.email)) { showToast('Enter a valid email address'); emailLink.focus(); return; }
      if (!safeWrite('madesh-profile', JSON.stringify(profile))) { showToast('Could not save changes'); return; }
      applyProfile(profile);
      setEditMode(false);
      showToast('Profile saved');
    });
    resetButton.addEventListener('click', () => {
      applyProfile(defaults);
      safeRemove('madesh-profile');
      safeRemove('madesh-avatar');
      document.getElementById('avatarImage').hidden = true;
      document.getElementById('avatarInitial').hidden = false;
      document.getElementById('photoInput').value = '';
      setEditMode(false);
      showToast('Profile reset');
    });

    document.querySelectorAll('.skill-row').forEach(row => {
      const button = row.querySelector('.skill-toggle');
      const openSkill = () => { if (!editing) navigate(`skill-${[...row.parentElement.children].indexOf(row) + 1}`); };
      button.addEventListener('click', openSkill);
      row.querySelector('.skill-row-inner').addEventListener('click', event => {
        if (event.target.closest('button') || event.target.closest('[contenteditable="true"]')) return;
        openSkill();
      });
    });
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('skillsList').classList.add('is-ready')));

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise((resolve, reject) => {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        try {
          const copied = document.execCommand('copy');
          helper.remove();
          copied ? resolve() : reject(new Error('Copy failed'));
        } catch (error) { helper.remove(); reject(error); }
      });
    }
    copyButton.addEventListener('click', async () => {
      try {
        await copyText(emailLink.textContent.trim());
        copyButton.textContent = 'Copied';
        showToast('Email copied');
        setTimeout(() => { copyButton.textContent = 'Copy email'; }, 2000);
      } catch (_) { showToast('Unable to copy email'); }
    });

    function escapeVCard(value) { return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
    document.getElementById('saveContactButton').addEventListener('click', () => {
      const profile = collectProfile();
      const lines = [
        'BEGIN:VCARD', 'VERSION:3.0', `FN:${escapeVCard(profile.name)}`, `N:${escapeVCard(profile.name)};;;;`,
        `TITLE:${escapeVCard(profile.role)}`, `EMAIL;TYPE=INTERNET:${profile.email}`,
        'URL;TYPE=GitHub:https://github.com/madesh', 'X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/madesh', 'END:VCARD'
      ];
      const file = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'madesh-contact.vcf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Contact card downloaded');
    });

    const avatarImage = document.getElementById('avatarImage');
    const avatarInitial = document.getElementById('avatarInitial');
    function displayAvatar(dataUrl, persist = true) {
      avatarImage.src = dataUrl;
      avatarImage.hidden = false;
      avatarInitial.hidden = true;
      return persist ? safeWrite('madesh-avatar', dataUrl) : true;
    }
    const savedAvatar = safeRead('madesh-avatar');
    if (savedAvatar) displayAvatar(savedAvatar, false);
    document.getElementById('uploadButton').addEventListener('click', () => document.getElementById('photoInput').click());
    document.getElementById('photoInput').addEventListener('change', event => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { showToast('Choose an image file'); event.target.value = ''; return; }
      const reader = new FileReader();
      reader.onerror = () => showToast('Could not read that image');
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => showToast('Could not load that image');
        image.onload = () => {
          const canvas = document.createElement('canvas');
          const size = 240;
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext('2d');
          const crop = Math.min(image.width, image.height);
          context.drawImage(image, (image.width - crop) / 2, (image.height - crop) / 2, crop, crop, 0, 0, size, size);
          const resized = canvas.toDataURL('image/jpeg', .76);
          showToast(displayAvatar(resized) ? 'Portrait saved' : 'Portrait updated for this visit');
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('shareButton').addEventListener('click', async () => {
      const shareData = { title: document.title, text: 'Madesh — Full-Stack Developer', url: location.href };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (error) {
          if (error.name !== 'AbortError') {
            try { await copyText(location.href); showToast('Page link copied'); } catch (_) { showToast('Could not share this page'); }
          }
        }
      } else {
        try { await copyText(location.href); showToast('Page link copied'); }
        catch (_) { showToast('Could not copy page link'); }
      }
    });
    document.getElementById('previousSkill').addEventListener('click', () => { if (activeSkill > 0) navigate(`skill-${activeSkill}`); });
    document.getElementById('nextSkill').addEventListener('click', () => { if (activeSkill < skillSpecs.length - 1) navigate(`skill-${activeSkill + 2}`); });
    document.getElementById('copySpecButton').addEventListener('click', async () => {
      const profile = collectProfile();
      const spec = skillSpecs[activeSkill];
      const brief = `${profile.skills[activeSkill].name}\n${profile.skills[activeSkill].description}\n\nFlagship: ${spec.caseTitle}\n${spec.caseCopy}\n\nDeliverables:\n${spec.deliverables.map((item, index) => `${index + 1}. ${item}`).join('\n')}`;
      try { await copyText(brief); showToast('Skill brief copied'); }
      catch (_) { showToast('Unable to copy skill brief'); }
    });

    const contactForm = document.getElementById('contactForm');
    const formFields = [
      { input: document.getElementById('senderName'), error: document.getElementById('nameError'), message: 'Enter your name.' },
      { input: document.getElementById('senderEmail'), error: document.getElementById('emailError'), message: 'Enter a valid email address.', validate: value => /^\S+@\S+\.\S+$/.test(value) },
      { input: document.getElementById('focusArea'), error: document.getElementById('focusError'), message: 'Choose a focus area.' }
    ];
    let modalInvoker = null;
    let modalAnimationTimer;
    function resetContactForm(focus) {
      contactForm.reset();
      document.getElementById('briefCount').textContent = '0 / 500';
      formFields.forEach(({ input, error }) => { input.setAttribute('aria-invalid', 'false'); error.textContent = ''; });
      const focusChoices = ['Next.js', 'TypeScript', 'Python', 'Something else'];
      document.getElementById('focusArea').value = focusChoices.includes(focus) ? focus : focus ? 'Something else' : '';
      contactForm.hidden = false;
      document.getElementById('successState').hidden = true;
      document.getElementById('sendInquiry').disabled = false;
      document.getElementById('sendInquiry').textContent = 'Send inquiry';
    }
    function openContact(focus = '') {
      clearTimeout(modalAnimationTimer);
      contactModal.classList.remove('is-closing');
      modalInvoker = document.activeElement;
      resetContactForm(focus);
      contactModal.hidden = false;
      page.inert = true;
      document.body.classList.add('modal-open');
      updateRuler();
      requestAnimationFrame(() => document.getElementById('senderName').focus());
    }
    function closeContact() {
      if (contactModal.hidden || contactModal.classList.contains('is-closing')) return;
      contactModal.classList.add('is-closing');
      modalAnimationTimer = setTimeout(() => {
        contactModal.hidden = true;
        contactModal.classList.remove('is-closing');
        page.inert = false;
        document.body.classList.remove('modal-open');
        if (modalInvoker && typeof modalInvoker.focus === 'function') modalInvoker.focus();
      }, 180);
    }
    document.getElementById('contactButton').addEventListener('click', () => openContact());
    document.getElementById('requestReviewButton').addEventListener('click', () => openContact(collectProfile().skills[activeSkill].name));
    document.getElementById('modalClose').addEventListener('click', closeContact);
    document.getElementById('cancelContact').addEventListener('click', closeContact);
    contactModal.addEventListener('click', event => { if (event.target === contactModal) closeContact(); });
    document.getElementById('projectBrief').addEventListener('input', event => { document.getElementById('briefCount').textContent = `${event.target.value.length} / 500`; });
    formFields.forEach(({ input, error }) => input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') { input.setAttribute('aria-invalid', 'false'); error.textContent = ''; }
    }));
    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      let firstInvalid = null;
      formFields.forEach(({ input, error, message, validate }) => {
        const value = input.value.trim();
        const valid = Boolean(value) && (!validate || validate(value));
        input.setAttribute('aria-invalid', String(!valid));
        error.textContent = valid ? '' : message;
        if (!valid && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      const inquiry = {
        name: document.getElementById('senderName').value.trim(),
        email: document.getElementById('senderEmail').value.trim(),
        focus: document.getElementById('focusArea').value,
        brief: document.getElementById('projectBrief').value.trim(),
        createdAt: new Date().toISOString()
      };
      const sendButton = document.getElementById('sendInquiry');
      sendButton.disabled = true;
      sendButton.textContent = 'Sending…';
      await new Promise(resolve => setTimeout(resolve, 800));
      let inquiries = [];
      try { inquiries = JSON.parse(safeRead('madesh-inquiries') || '[]'); } catch (_) { inquiries = []; }
      if (!Array.isArray(inquiries)) inquiries = [];
      safeWrite('madesh-inquiries', JSON.stringify([inquiry, ...inquiries].slice(0, 5)));
      const subject = encodeURIComponent(`Inquiry about ${inquiry.focus}`);
      const bodyText = encodeURIComponent(`Name: ${inquiry.name}\nEmail: ${inquiry.email}\nFocus: ${inquiry.focus}\n\n${inquiry.brief}`);
      document.getElementById('emailAppLink').href = `mailto:${collectProfile().email}?subject=${subject}&body=${bodyText}`;
      contactForm.hidden = true;
      document.getElementById('successState').hidden = false;
      document.getElementById('modalTitle').focus();
      showToast('Inquiry sent. I’ll reply within 24 hours.');
    });
    contactModal.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const focusable = [...contactModal.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]')].filter(element => !element.closest('[hidden]'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeIndex = focusable.indexOf(document.activeElement);
      if (activeIndex === -1) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    document.getElementById('printButton').addEventListener('click', () => window.print());

    const shortcutsPopover = document.getElementById('shortcutsPopover');
    const shortcutsButton = document.getElementById('shortcutsButton');
    function toggleShortcuts(force) {
      const open = typeof force === 'boolean' ? force : shortcutsPopover.hidden;
      shortcutsPopover.hidden = !open;
      shortcutsButton.setAttribute('aria-expanded', String(open));
      if (open) document.getElementById('shortcutsClose').focus();
      else if (!skillView.hidden) document.getElementById('detailTitle').focus();
      else if (!contactModal.hidden) document.getElementById('modalTitle').focus();
      else shortcutsButton.focus();
    }
    shortcutsButton.addEventListener('click', () => toggleShortcuts());
    document.getElementById('shortcutsClose').addEventListener('click', () => toggleShortcuts(false));
    document.addEventListener('keydown', event => {
      const target = event.target;
      const isEditingText = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (event.key === 'Escape') {
        if (!contactModal.hidden) { closeContact(); return; }
        if (!shortcutsPopover.hidden) { toggleShortcuts(false); return; }
        if (!skillView.hidden) { navigate('profile'); return; }
      }
      if (isEditingText || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key.toLowerCase() === 't') { event.preventDefault(); (contactModal.hidden ? skillView.hidden ? themeToggle : document.querySelector('.detail-theme') : document.querySelector('.modal-theme')).click(); }
      else if (event.key.toLowerCase() === 'e') {
        event.preventDefault();
        if (!skillView.hidden) { navigate('profile'); requestAnimationFrame(() => editButton.click()); }
        else editButton.click();
      }
      else if (event.key.toLowerCase() === 'c') { event.preventDefault(); copyButton.click(); }
      else if (event.key.toLowerCase() === 'm' && contactModal.hidden) { event.preventDefault(); openContact(); }
      else if (event.key === '?' && contactModal.hidden) { event.preventDefault(); toggleShortcuts(); }
      else if (!skillView.hidden && event.key === 'ArrowLeft' && activeSkill > 0) { event.preventDefault(); navigate(`skill-${activeSkill}`); }
      else if (!skillView.hidden && event.key === 'ArrowRight' && activeSkill < skillSpecs.length - 1) { event.preventDefault(); navigate(`skill-${activeSkill + 2}`); }
    });
  