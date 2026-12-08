(() => {
  'use strict';

  const nav = document.querySelector('#navigation');
  const mobileToggle = document.querySelector('.menu-toggle');
  const menuButtons = document.querySelectorAll('.activity-toggle, .section-toggle');
  const menuPanels = () => [...menuButtons].map(button => document.getElementById(button.getAttribute('aria-controls'))).filter(Boolean);

  function closeMenus() {
    menuButtons.forEach(button => {
      button.setAttribute('aria-expanded', 'false');
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (panel) panel.hidden = true;
    });
  }

  if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      mobileToggle.textContent = open ? '×' : '☰';
      if (!open) closeMenus();
    });
  }

  menuButtons.forEach(button => button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    const open = panel.hidden;
    closeMenus();
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }));

  document.addEventListener('click', event => {
    if (!event.target.closest('.header-bottom') || event.target.closest('.activity-menu a')) closeMenus();
    if (nav && mobileToggle && event.target.closest('#navigation a') && nav.classList.contains('open')) {
      nav.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.setAttribute('aria-label', 'Ouvrir le menu');
      mobileToggle.textContent = '☰';
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const active = document.querySelector('.activity-toggle[aria-expanded="true"], .section-toggle[aria-expanded="true"]');
    if (active) { closeMenus(); active.focus(); }
  });

  document.querySelectorAll('.js-accordion__trigger').forEach(button => {
    button.addEventListener('click', () => button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true')));
  });

  document.querySelectorAll('.c-tabs__nav-item').forEach(tab => {
    const activate = () => {
      const root = tab.closest('.c-tabs');
      if (!root) return;
      root.querySelectorAll('.c-tabs__nav-item').forEach(item => {
        item.classList.toggle('active', item === tab);
        item.tabIndex = item === tab ? 0 : -1;
        item.setAttribute('aria-selected', String(item === tab));
      });
      root.querySelectorAll('.c-tabs__content-item').forEach(panel => panel.classList.toggle('active', panel.id === tab.getAttribute('aria-controls')));
    };
    tab.addEventListener('click', activate);
    tab.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); }
    });
  });

  document.querySelectorAll('.js-tabs__button').forEach(button => button.addEventListener('click', () => {
    const target = document.querySelector('.c-tabs__nav-item[aria-controls="' + button.getAttribute('aria-controls') + '"]');
    if (target) target.click();
  }));

  document.querySelectorAll('.c-carousel__three-column__prev, .c-carousel__three-column__next, .c-carousel__two-column__prev, .c-carousel__two-column__next').forEach(button => {
    button.setAttribute('role', 'button'); button.tabIndex = 0;
    const move = () => {
      const outer = button.closest('.carousel') || button.closest('[class*="carousel"]')?.parentElement;
      const track = outer?.querySelector('.swiper-wrapper');
      if (track) track.scrollBy({ left: (button.className.includes('__prev') ? -1 : 1) * track.clientWidth / 2, behavior: 'smooth' });
    };
    button.addEventListener('click', move);
    button.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); move(); }
    });
  });

  // Carry only the explicitly requested attribution identifiers through internal navigation and lead payloads.
  const trackingKeys = ['ltm_source', 'ltm_category', 'ltm_typ', 'gclid', 'msclkid'];
  const currentPath = window.location.pathname;
  document.querySelectorAll('#navigation a[href]').forEach(link => {
    const destination = new URL(link.href, window.location.href);
    if (destination.pathname === currentPath) link.setAttribute('aria-current', 'page');
  });
  const currentParams = new URLSearchParams(window.location.search);
  const tracking = Object.fromEntries(trackingKeys.filter(key => currentParams.has(key)).map(key => [key, currentParams.get(key)]));
  document.querySelectorAll('a[href]').forEach(link => {
    const raw = link.getAttribute('href');
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) return;
    try {
      const destination = new URL(raw, window.location.href);
      if (destination.origin !== window.location.origin) return;
      trackingKeys.forEach(key => {
        if (!destination.searchParams.has(key) && tracking[key]) destination.searchParams.set(key, tracking[key]);
      });
      link.href = destination.pathname + destination.search + destination.hash;
    } catch (_) { /* Keep malformed/external links untouched; validation reports local link problems separately. */ }
  });

  // The archived homepage contains content links with no destination. Give them a meaningful internal route.
  const linkRoutes = [
    [/multirisque|locaux|biens|activité|activite|décennale|responsabilité civile|rc pro|flotte|véhicule|auto entrepreneur|litige|chaleur/i, 'protection-activite.html'],
    [/santé collective|complémentaire santé collective|prévoyance collective|salariés/i, 'assurance-salaries.html'],
    [/dirigeant|prévoyance du professionnel/i, 'assurance-dirigeant.html'],
    [/crédit|impayé/i, 'assurance-credit.html'],
    [/outre-mer|territoire/i, 'outre-mer.html'],
    [/métier|secteur|assurance des professionnels|assurance de l'entreprise/i, '#metiers'],
    [/portail de services/i, '#services']
  ];
  document.querySelectorAll('a:not([href])').forEach(link => {
    const label = `${link.getAttribute('aria-label') || ''} ${link.textContent || ''}`.trim();
    const match = linkRoutes.find(([pattern]) => pattern.test(label));
    link.setAttribute('href', match ? match[1] : '#demande');
  });

  // Configure category-specific, two-step lead forms. No endpoint or CRM is presumed to exist.
  const pageName = window.location.pathname.split('/').pop() || 'index.html';
  const configs = {
    'index.html': {
      title: 'Faites étudier vos besoins en assurance', intro: 'Décrivez votre activité pour préparer une demande auprès des assureurs.', category: 'Assurance professionnelle',
      fields: `<div class="field"><label for="lead-category">Votre besoin principal <span aria-hidden="true">*</span></label><select id="lead-category" name="besoin" required><option value="">Sélectionnez un besoin</option><option>Protection de l’activité</option><option>Assurance du dirigeant</option><option>Assurance des salariés</option><option>Assurance-crédit</option><option>Assurances en Outre-mer</option></select></div>
      <div class="field"><label for="lead-activity">Votre secteur d’activité <span aria-hidden="true">*</span></label><select id="lead-activity" name="secteur" required><option value="">Sélectionnez un secteur</option><option>Artisanat / bâtiment</option><option>Commerce / services</option><option>Profession libérale</option><option>Association / sport</option><option>Industrie / transport</option><option>Autre activité</option></select></div>
      <div class="field"><label for="lead-size">Effectif de l’entreprise</label><select id="lead-size" name="effectif"><option value="">Sélectionnez une tranche</option><option>Je travaille seul</option><option>2 à 9 personnes</option><option>10 à 49 personnes</option><option>50 personnes ou plus</option></select></div>`
    },
    'protection-activite.html': {
      title: 'Comparez les protections de votre activité', intro: 'Précisez les risques à couvrir pour orienter la recherche.', category: 'Protection de l’activité',
      fields: `<div class="field"><label for="lead-need">La protection qui vous intéresse <span aria-hidden="true">*</span></label><select id="lead-need" name="besoin" required><option value="">Sélectionnez une protection</option><option>Multirisque professionnelle / locaux</option><option>Responsabilité civile professionnelle</option><option>Véhicule professionnel / flotte</option><option>Cyber risques</option><option>Responsabilité environnementale</option><option>Autre protection de l’activité</option></select></div>
      <div class="field"><label for="lead-sector">Votre secteur d’activité <span aria-hidden="true">*</span></label><select id="lead-sector" name="secteur" required><option value="">Sélectionnez un secteur</option><option>Artisanat / bâtiment</option><option>Commerce</option><option>Conseil / profession libérale</option><option>Industrie / transport</option><option>Association / sport</option><option>Autre</option></select></div>
      <div class="field"><label for="lead-postcode">Code postal de l’activité</label><input id="lead-postcode" name="code_postal" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" placeholder="Ex. 75001"></div>`
    },
    'assurance-dirigeant.html': {
      title: 'Comparez les solutions pour le dirigeant', intro: 'Votre statut et votre priorité aident à cibler les offres.', category: 'Assurance du dirigeant', needsFieldIndex: 1,
      fields: `<div class="field"><label for="lead-status">Votre statut <span aria-hidden="true">*</span></label><select id="lead-status" name="statut" required><option value="">Sélectionnez votre statut</option><option>Travailleur non salarié (TNS)</option><option>Assimilé salarié</option><option>En création / reprise</option><option>Autre statut</option></select></div>
      <div class="field"><label for="lead-need">Votre priorité <span aria-hidden="true">*</span></label><select id="lead-need" name="besoin" required><option value="">Sélectionnez votre besoin</option><option>Complémentaire santé</option><option>Prévoyance</option><option>Retraite / épargne</option><option>Responsabilité du dirigeant</option><option>Je souhaite être orienté</option></select></div>
      <div class="field"><label for="lead-postcode">Code postal</label><input id="lead-postcode" name="code_postal" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" placeholder="Ex. 75001"></div>`
    },
    'assurance-salaries.html': {
      title: 'Comparez les protections collectives', intro: 'Indiquez la taille de votre structure et votre projet collectif.', category: 'Assurance des salariés', needsFieldIndex: 1,
      fields: `<div class="field"><label for="lead-size">Nombre de salariés <span aria-hidden="true">*</span></label><select id="lead-size" name="effectif" required><option value="">Sélectionnez une tranche</option><option>1 à 9</option><option>10 à 49</option><option>50 à 249</option><option>250 ou plus</option></select></div>
      <div class="field"><label for="lead-need">Votre projet <span aria-hidden="true">*</span></label><select id="lead-need" name="besoin" required><option value="">Sélectionnez votre besoin</option><option>Complémentaire santé collective</option><option>Prévoyance collective</option><option>Retraite collective</option><option>Épargne salariale</option><option>Revoir plusieurs garanties</option></select></div>
      <div class="field"><label for="lead-postcode">Code postal de l’entreprise</label><input id="lead-postcode" name="code_postal" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" placeholder="Ex. 75001"></div>`
    },
    'assurance-credit.html': {
      title: 'Comparez les solutions de sécurisation des créances', intro: 'Quelques éléments sur vos ventes orientent la recherche.', category: 'Assurance-crédit', needsFieldIndex: 2,
      fields: `<div class="field"><label for="lead-turnover">Chiffre d’affaires annuel <span aria-hidden="true">*</span></label><select id="lead-turnover" name="chiffre_affaires" required><option value="">Sélectionnez une tranche</option><option>Moins de 500 000 €</option><option>500 000 à 2 M€</option><option>2 à 10 M€</option><option>Plus de 10 M€</option><option>Je préfère ne pas préciser</option></select></div>
      <div class="field"><label for="lead-market">Vos clients se trouvent principalement <span aria-hidden="true">*</span></label><select id="lead-market" name="zone_clients" required><option value="">Sélectionnez une zone</option><option>En France</option><option>En France et à l’étranger</option><option>À l’étranger principalement</option></select></div>
      <div class="field"><label for="lead-need">Votre priorité</label><select id="lead-need" name="besoin"><option value="">Sélectionnez une priorité</option><option>Prévenir les impayés</option><option>Recouvrer des créances</option><option>Protéger les ventes à l’export</option><option>Cautions / garanties</option></select></div>`
    },
    'outre-mer.html': {
      title: 'Comparez selon votre territoire', intro: 'Le territoire et votre besoin permettent d’orienter les recherches.', category: 'Assurances en Outre-mer', needsFieldIndex: 1,
      fields: `<div class="field"><label for="lead-territory">Votre territoire <span aria-hidden="true">*</span></label><select id="lead-territory" name="territoire" required><option value="">Sélectionnez votre territoire</option><option>Guadeloupe</option><option>Martinique</option><option>Guyane</option><option>La Réunion</option><option>Mayotte</option><option>Autre territoire ultramarin</option></select></div>
      <div class="field"><label for="lead-need">Votre besoin <span aria-hidden="true">*</span></label><select id="lead-need" name="besoin" required><option value="">Sélectionnez une protection</option><option>Protection de l’activité / des biens</option><option>Risques climatiques et naturels</option><option>Santé / prévoyance</option><option>Assurance des salariés</option><option>Je souhaite être orienté</option></select></div>
      <div class="field"><label for="lead-sector">Votre secteur d’activité</label><select id="lead-sector" name="secteur"><option value="">Sélectionnez un secteur</option><option>Artisanat / commerce</option><option>Services / professions libérales</option><option>Association / sport</option><option>Autre</option></select></div>`
    },
    'comparatifs.html': {
      title: 'Préparez votre demande de mise en relation', intro: 'Précisez votre activité et le besoin à faire étudier par un assureur.', category: 'Mise en relation multi-catégories',
      fields: `<div class="field"><label for="lead-category">Votre besoin principal <span aria-hidden="true">*</span></label><select id="lead-category" name="besoin" required><option value="">Sélectionnez un besoin</option><option>Protection de l’activité</option><option>Assurance du dirigeant</option><option>Assurance des salariés</option><option>Assurance-crédit</option><option>Assurances en Outre-mer</option></select></div>
      <div class="field"><label for="lead-sector">Votre secteur d’activité <span aria-hidden="true">*</span></label><select id="lead-sector" name="secteur" required><option value="">Sélectionnez un secteur</option><option>Artisanat / bâtiment</option><option>Commerce / services</option><option>Profession libérale</option><option>Association / sport</option><option>Industrie / transport</option><option>Autre activité</option></select></div>
      <div class="field"><label for="lead-size">Effectif de l’entreprise</label><select id="lead-size" name="effectif"><option value="">Sélectionnez une tranche</option><option>Je travaille seul</option><option>2 à 9 personnes</option><option>10 à 49 personnes</option><option>50 personnes ou plus</option></select></div>`
    }
  };

  const topicDataElement = document.getElementById('topic-form-data');
  let topicFormData = null;
  if (topicDataElement) {
    try { topicFormData = JSON.parse(topicDataElement.textContent); }
    catch (_) { topicFormData = null; }
  }
  const escapeFieldText = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const topicSelect = (id, name, label, options) => `<div class="field"><label for="${id}">${escapeFieldText(label)} <span aria-hidden="true">*</span></label><select id="${id}" name="${name}" required><option value="">Choisissez une réponse</option>${options.map(option => `<option value="${escapeFieldText(option)}">${escapeFieldText(option)}</option>`).join('')}</select></div>`;
  const pageConfig = topicFormData
    ? { title: topicFormData.title, intro: 'Précisez ce besoin pour préparer votre demande de mise en relation.', category: topicFormData.category }
    : (configs[pageName] || configs['index.html']);
  const configuredFields = topicFormData
    ? [
        topicSelect('lead-topic-need', 'besoin', topicFormData.questionOne, topicFormData.optionsOne),
        topicSelect('lead-topic-solution', 'solution', topicFormData.questionTwo, topicFormData.optionsTwo)
      ]
    : [...String(pageConfig.fields || '').matchAll(/<div class="field">[\s\S]*?<\/div>/g)].map(match => match[0]);
  const topicNeedIndex = topicFormData && /quel besoin|quelle protection|quelle aide|quelle catégorie|quel risque|quelle garantie|quel dispositif/i.test(topicFormData.questionTwo) ? 1 : 0;
  const needsFieldIndex = topicFormData ? topicNeedIndex : (pageConfig.needsFieldIndex || 0);
  const needsFields = configuredFields[needsFieldIndex] || configuredFields[0] || '';
  const solutionsFields = configuredFields.filter((_, index) => index !== needsFieldIndex).join('');

  const formAnchor = document.createElement('section');
  formAnchor.className = 'compare-form-section in-hero-form';
  formAnchor.id = 'demande';
  formAnchor.setAttribute('aria-labelledby', 'lead-form-label');
  formAnchor.innerHTML = `<div class="container compare-form-layout">
    <div class="compare-form-copy"><span class="section-eyebrow">MISE EN RELATION EN ASSURANCE</span><h2 id="compare-form-title">${pageConfig.title}</h2><p>${pageConfig.intro}</p>
      <ul class="compare-benefits"><li>Choisissez votre besoin</li><li>Précisez les solutions à étudier</li><li>Chaque assureur reste libre des suites données</li></ul>
    </div>
    <form class="compare-form" novalidate>
      <h2 class="form-card-title" id="lead-form-label">${pageConfig.title}</h2>
      <div class="progress-header"><span class="step-label">Étape 1 sur 3 · Choix des besoins</span><span class="progress-value">33 %</span></div>
      <div class="progress-track" role="progressbar" aria-label="Progression du formulaire" aria-valuemin="1" aria-valuemax="3" aria-valuenow="1"><span style="width:33.33%"></span></div>
      <div class="form-step is-active" data-step="1"><h3>1. Choix des besoins</h3><p class="form-step-hint">Sélectionnez le besoin principal à faire étudier.</p>${needsFields}<div class="form-actions"><span></span><button type="button" class="form-next">Continuer <span aria-hidden="true">→</span></button></div></div>
      <div class="form-step" data-step="2" hidden><h3>2. Choix des solutions</h3><p class="form-step-hint">Indiquez les solutions ou précisions qui correspondent à votre situation.</p>${solutionsFields}<div class="form-actions"><button type="button" class="form-back">← Retour</button><button type="button" class="form-next">Continuer <span aria-hidden="true">→</span></button></div></div>
      <div class="form-step" data-step="3" hidden><h3>3. Vos coordonnées</h3><p class="form-step-hint">Tous les champs sont obligatoires.</p>
        <div class="field"><label for="lead-name">Nom et prénom <span aria-hidden="true">*</span></label><input id="lead-name" name="nom" autocomplete="name" required maxlength="100" placeholder="Votre nom"></div>
        <div class="field"><label for="lead-company">Entreprise <span aria-hidden="true">*</span></label><input id="lead-company" name="entreprise" autocomplete="organization" required maxlength="120" placeholder="Nom de votre entreprise"></div>
        <div class="field"><label for="lead-email">E-mail professionnel <span aria-hidden="true">*</span></label><input id="lead-email" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="vous@entreprise.fr"></div>
        <div class="field"><label for="lead-phone">Téléphone <span aria-hidden="true">*</span></label><input id="lead-phone" name="telephone" type="tel" autocomplete="tel" inputmode="tel" pattern="[+0-9(). -]{8,20}" required maxlength="20" placeholder="Votre numéro"></div>
        <div class="privacy-field"><input id="lead-consent" name="consentement" type="checkbox" required><label for="lead-consent">J’accepte l’utilisation de ces informations pour répondre à ma demande et leur transmission aux destinataires indiqués dans la <a id="lead-privacy" target="_blank" rel="noopener">notice de confidentialité</a>. <span aria-hidden="true">*</span></label></div>
        <p class="form-unavailable" id="form-unavailable-note" role="status">Le service de mise en relation n’est pas activé. Les champs seront ouverts après sa configuration.</p>
        <div class="form-actions"><button type="button" class="form-back">← Retour</button><button type="submit" class="form-submit">Préparer ma demande <span aria-hidden="true">→</span></button></div>
      </div>
      <p class="form-feedback" role="status" aria-live="polite"></p>
      <p class="form-legal">ComparateurPro facilite la mise en relation. Les assureurs décident seuls des offres, tarifs et suites données, et restent responsables des contrats.</p>
    </form>
  </div>`;

  const detailHero = document.querySelector('.page-hero .page-hero-content');
  const homeHeroGrid = document.querySelector('.c-stage--with-navigation .c-stage__content__grid');
  if (detailHero) {
    const copy = document.createElement('div');
    copy.className = 'page-hero-copy';
    while (detailHero.firstChild) copy.append(detailHero.firstChild);
    detailHero.classList.add('page-hero-with-form');
    detailHero.append(copy, formAnchor);
    detailHero.closest('.page-hero')?.classList.add('page-hero-conversion');
  } else if (homeHeroGrid) {
    const copy = document.createElement('div');
    copy.className = 'home-hero-copy';
    while (homeHeroGrid.firstChild) copy.append(homeHeroGrid.firstChild);
    homeHeroGrid.append(copy, formAnchor);
    document.querySelector('.c-stage--with-navigation')?.classList.add('home-hero-conversion');
  } else {
    const placement = document.querySelector('.page-hero') || document.querySelector('.c-stage--with-navigation');
    if (placement) placement.insertAdjacentElement('afterend', formAnchor);
  }

  const form = formAnchor.querySelector('form');
  form.querySelectorAll('[data-step="1"] input, [data-step="1"] select, [data-step="2"] input, [data-step="2"] select, [data-step="3"] input, [data-step="3"] select').forEach(field => {
    field.required = true;
    const label = field.id ? form.querySelector(`label[for="${field.id}"]`) : null;
    if (label && !label.querySelector('[aria-hidden="true"]')) {
      const requiredMark = document.createElement('span');
      requiredMark.setAttribute('aria-hidden', 'true');
      requiredMark.textContent = ' *';
      label.append(requiredMark);
    }
  });
  const leadConfig = window.COMPARATEURPRO_CONFIG || {};
  const privacyLink = formAnchor.querySelector('#lead-privacy');
  if (privacyLink) {
    if (leadConfig.privacyUrl) {
      try {
        const privacyAddress = new URL(leadConfig.privacyUrl, window.location.href);
        if (privacyAddress.protocol === 'https:' || privacyAddress.origin === window.location.origin) privacyLink.href = privacyAddress.href;
        else throw new Error('URL de confidentialité invalide');
      } catch (_) { privacyLink.removeAttribute('href'); privacyLink.textContent = 'notice de confidentialité non publiée'; }
    } else { privacyLink.removeAttribute('href'); privacyLink.textContent = 'notice de confidentialité non publiée'; }
  }
  const integrationReady = Boolean(leadConfig.endpoint && leadConfig.controllerName && leadConfig.recipientsDescription && leadConfig.retentionPeriod && privacyLink?.hasAttribute('href'));
  const contactStep = form.querySelector('[data-step="3"]');
  const unavailableNote = form.querySelector('#form-unavailable-note');
  if (!integrationReady) {
    contactStep.querySelectorAll('input, select, textarea').forEach(field => { field.disabled = true; });
    form.querySelector('.form-submit').disabled = true;
  } else {
    unavailableNote.hidden = true;
    const contactHint = contactStep.querySelector('.form-step-hint');
    if (contactHint) contactHint.textContent = 'Vos coordonnées seront transmises au service indiqué dans la notice après votre accord.';
  }
  const pushTrackingEvent = (eventName, extra = {}) => {
    if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: eventName, page_path: window.location.pathname, ...extra });
  };
  let formStarted = false;
  let formViewed = false;
  if (form) {
    const feedback = form.querySelector('.form-feedback');
    form.addEventListener('input', () => {
      if (formStarted) return;
      formStarted = true;
      pushTrackingEvent('referral_form_start', { referral_category: pageConfig.category });
    }, { once: true });
    form.addEventListener('submit', () => pushTrackingEvent('referral_form_submit_attempt', { referral_category: pageConfig.category }));
    if ('IntersectionObserver' in window) {
      const formObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting) && !formViewed) {
          formViewed = true;
          pushTrackingEvent('referral_form_view', { referral_category: pageConfig.category });
        }
      }, { threshold: 0.25 });
      formObserver.observe(formAnchor);
    } else {
      formViewed = true;
      pushTrackingEvent('referral_form_view', { referral_category: pageConfig.category });
    }
    const setStep = number => {
      form.querySelectorAll('.form-step').forEach(step => {
        const active = Number(step.dataset.step) === number;
        step.hidden = !active;
        step.classList.toggle('is-active', active);
      });
      const progress = form.querySelector('.progress-track');
      const progressPercent = Math.round(number / 3 * 100);
      progress.setAttribute('aria-valuenow', String(number));
      progress.querySelector('span').style.width = `${progressPercent}%`;
      form.querySelector('.step-label').textContent = `Étape ${number} sur 3 · ${['Choix des besoins', 'Choix des solutions', 'Vos coordonnées'][number - 1]}`;
      form.querySelector('.progress-value').textContent = `${progressPercent} %`;
      feedback.textContent = '';
      const focusTarget = form.querySelector(`[data-step="${number}"] select:not(:disabled), [data-step="${number}"] input:not(:disabled)`) || form.querySelector(`[data-step="${number}"] .form-back`);
      focusTarget?.focus();
    };
    const validateStep = number => {
      const step = form.querySelector(`[data-step="${number}"]`);
      for (const field of step.querySelectorAll('input, select')) {
        if (!field.checkValidity()) { field.reportValidity(); field.focus(); return false; }
      }
      return true;
    };
    form.querySelectorAll('.form-next').forEach(button => button.addEventListener('click', () => {
      const currentStep = Number(button.closest('.form-step').dataset.step);
      if (validateStep(currentStep)) setStep(currentStep + 1);
    }));
    form.querySelectorAll('.form-back').forEach(button => button.addEventListener('click', () => {
      const currentStep = Number(button.closest('.form-step').dataset.step);
      setStep(currentStep - 1);
    }));
    form.querySelectorAll('input, select').forEach(field => field.addEventListener('input', () => {
      field.setAttribute('aria-invalid', String(!field.checkValidity()));
    }));
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!validateStep(3) || form.dataset.submitting === 'true') return;
      const config = leadConfig;
      if (!integrationReady) {
        feedback.textContent = 'Le service de mise en relation n’est pas encore disponible.';
        feedback.classList.add('is-error');
        return;
      }
      if (!form.querySelector('#lead-consent').checked) {
        form.querySelector('#lead-consent').reportValidity();
        return;
      }
      form.dataset.submitting = 'true';
      const submit = form.querySelector('.form-submit');
      submit.disabled = true;
      submit.textContent = 'Envoi en cours…';
      feedback.classList.remove('is-error');
      const payload = Object.fromEntries(new FormData(form).entries());
      Object.assign(payload, tracking, {
        categorie_page: pageConfig.category,
        page_url: window.location.href,
        date_demande: new Date().toISOString(),
        consentement: form.querySelector('#lead-consent').checked,
        configuration: { responsable: config.controllerName, destinataires: config.recipientsDescription, conservation: config.retentionPeriod, notice_confidentialite: config.privacyUrl }
      });
      try {
        const endpoint = new URL(config.endpoint, window.location.href);
        if (endpoint.protocol !== 'https:' && endpoint.origin !== window.location.origin) throw new Error('Endpoint non sécurisé');
        const response = await fetch(endpoint.href, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload), credentials: 'same-origin' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        if (result.success !== true) throw new Error('Réponse métier non confirmée');
        feedback.textContent = 'Votre demande a bien été transmise au service destinataire. Chaque assureur reste libre de l’étudier et de vous répondre.';
        feedback.classList.add('is-success');
        form.querySelectorAll('.form-step').forEach(step => { step.hidden = true; });
        form.querySelector('.progress-header').hidden = true;
        form.querySelector('.progress-track').hidden = true;
        form.querySelector('.form-legal').hidden = true;
        form.reset();
        if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: 'lead_form_success', lead_category: pageConfig.category });
      } catch (error) {
        feedback.textContent = 'L’envoi a échoué. Votre demande n’a pas été confirmée ; réessayez ultérieurement ou contactez le support du site.';
        feedback.classList.add('is-error');
      } finally {
        form.dataset.submitting = 'false';
        if (!form.querySelector('.progress-header').hidden) {
          submit.disabled = false;
          submit.innerHTML = 'Préparer ma demande <span aria-hidden="true">→</span>';
        }
      }
    });
  }

  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    let destination;
    try { destination = new URL(anchor.href, window.location.href); } catch (_) { return; }
    if (destination.hash === '#demande') pushTrackingEvent('referral_cta_click', { cta_location: anchor.className || 'link' });
  });

  const makeConversionCta = (position) => {
    const section = document.createElement('section');
    section.className = `conversion-cta conversion-cta-${position}`;
    section.setAttribute('aria-label', 'Préparation d’une demande de mise en relation avec un assureur');
    section.innerHTML = `<div class="container conversion-cta-inner"><div><span class="section-eyebrow">MISE EN RELATION EN ASSURANCE</span><h2>Présentez votre besoin aux assureurs</h2><p>Le service de transmission n’est pas encore activé. Lorsqu’il le sera, un ou plusieurs assureurs pourront étudier votre demande selon les partenaires disponibles ; chacun décidera librement des suites à donner.</p></div><a class="conversion-cta-button" href="#demande">Préparer ma demande <span aria-hidden="true">→</span></a></div>`;
    return section;
  };
  const midpoint = document.querySelector('.page-solutions') || document.querySelector('.compare-guide') || document.querySelector('.topic-detail') || document.querySelector('#services')?.closest('.carousel.container');
  if (midpoint) midpoint.insertAdjacentElement('afterend', makeConversionCta('mid'));
  const footer = document.querySelector('.brand-footer');
  const main = document.querySelector('main');
  if (main) main.append(makeConversionCta('end'));
  else if (footer) footer.insertAdjacentElement('beforebegin', makeConversionCta('end'));

  const stickyCta = document.createElement('a');
  stickyCta.className = 'sticky-compare-cta';
  stickyCta.href = '#demande';
  stickyCta.innerHTML = 'Préparer ma demande <span aria-hidden="true">↑</span>';
  stickyCta.setAttribute('aria-label', 'Revenir au formulaire de mise en relation');
  document.body.append(stickyCta);
  if ('IntersectionObserver' in window) {
    const stickyObserver = new IntersectionObserver(entries => {
      stickyCta.hidden = entries.some(entry => entry.isIntersecting && entry.intersectionRatio > 0.2);
    }, { threshold: [0, 0.2, 0.4] });
    stickyObserver.observe(formAnchor);
  }
})();
