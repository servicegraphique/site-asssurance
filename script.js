(() => {
  'use strict';

  window.dataLayer = window.dataLayer || [];
  const CONSENT_STORAGE_KEY = 'comparateurpro_cookie_choice_v1';
  let storedConsent = {};
  try { storedConsent = JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) || '{}') || {}; } catch (_) { storedConsent = {}; }
  const externalConsentWasSet = typeof window.COMPARATEURPRO_ANALYTICS_CONSENT === 'boolean' || typeof window.COMPARATEURPRO_MARKETING_CONSENT === 'boolean';
  window.COMPARATEURPRO_ANALYTICS_CONSENT = typeof window.COMPARATEURPRO_ANALYTICS_CONSENT === 'boolean' ? window.COMPARATEURPRO_ANALYTICS_CONSENT : storedConsent.analytics === true;
  window.COMPARATEURPRO_MARKETING_CONSENT = typeof window.COMPARATEURPRO_MARKETING_CONSENT === 'boolean' ? window.COMPARATEURPRO_MARKETING_CONSENT : storedConsent.marketing === true;
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    functionality_storage: 'granted', security_storage: 'granted', wait_for_update: 500
  });
  const standardCrmEndpointDefault = 'https://mc.hellolead.pro/mon_compte/api/webflow/get_information.php';
  const standardSheetsEndpointDefault = 'https://script.google.com/macros/s/AKfycbwrbyCb9-cAmIRPGNvnb-aM-CkhQAerrkfP3_HSw-ewmThxsn4vbZt5daaq2aOnL01a1w/exec';
  const standardSmsEndpointDefault = 'https://mc.hellolead.pro/mon_compte/api/smspartner/envoi_code_verification.php';
  window.COMPARATEURPRO_CONFIG = Object.assign({
    crmEndpoint: standardCrmEndpointDefault,
    crmMode: 'nocors',
    crmFormIdBase: 'a90175559945824',
    sheetsEndpoint: standardSheetsEndpointDefault,
    smsEndpoint: standardSmsEndpointDefault,
    requireSmsVerification: true,
    gtmId: 'GTM-53SH7D7F',
    privacyUrl: 'https://www.comparateurpro.fr/politique-de-confidentialite-donnees-personnelles/'
  }, window.COMPARATEURPRO_CONFIG || {});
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

  // Hover is an enhancement on mouse/trackpad; click and keyboard remain available everywhere.
  const desktopHover = window.matchMedia?.('(hover: hover) and (pointer: fine) and (min-width: 1101px)');
  if (nav && desktopHover?.matches) {
    menuButtons.forEach(button => button.addEventListener('pointerenter', () => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (!panel) return;
      closeMenus();
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
    }));
    nav.addEventListener('pointerleave', closeMenus);
  }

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

  // Carry campaign attribution through internal links and the current browsing session.
  const trackingKeys = ['source', 'categorie', 'user', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'utm_category', 'utm_user', 'ltm_source', 'ltm_category', 'ltm_typ', 'ltm_user', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'ttclid'];
  const marketingTrackingKeys = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'ttclid'];
  const analyticsTrackingKeys = trackingKeys.filter(key => !marketingTrackingKeys.includes(key));
  const currentPath = window.location.pathname;
  document.querySelectorAll('#navigation a[href]').forEach(link => {
    const destination = new URL(link.href, window.location.href);
    if (destination.pathname === currentPath) link.setAttribute('aria-current', 'page');
  });
  const readUrlTracking = address => {
    const url = new URL(address, window.location.href);
    const params = new URLSearchParams(url.search);
    const hashParams = new URLSearchParams(url.hash.replace(/^#\/?/, ''));
    const values = {};
    trackingKeys.forEach(key => {
      const value = params.get(key) || hashParams.get(key);
      if (value) values[key] = value.slice(0, 500);
    });
    return values;
  };
  const trackingStorageKey = 'comparateurpro_attribution_v1';
  let tracking = {};
  try { tracking = JSON.parse(sessionStorage.getItem(trackingStorageKey) || '{}') || {}; } catch (_) { tracking = {}; }
  tracking = { ...tracking, ...readUrlTracking(window.location.href) };
  const decorateInternalLinks = () => {
    document.querySelectorAll('a[href]').forEach(link => {
      const raw = link.getAttribute('href');
      if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) return;
      try {
        const destination = new URL(raw, window.location.href);
        if (destination.origin !== window.location.origin) return;
        const linkTracking = { ...tracking, ...readUrlTracking(destination.href) };
        trackingKeys.forEach(key => {
          const consented = marketingTrackingKeys.includes(key)
            ? window.COMPARATEURPRO_MARKETING_CONSENT === true
            : window.COMPARATEURPRO_ANALYTICS_CONSENT === true;
          if (consented && !destination.searchParams.has(key) && linkTracking[key]) destination.searchParams.set(key, linkTracking[key]);
          if (!consented) destination.searchParams.delete(key);
        });
        link.href = destination.pathname + destination.search + destination.hash;
      } catch (_) { /* Keep malformed/external links untouched; validation reports local link problems separately. */ }
    });
  };
  const refreshTrackingConsent = () => {
    const stored = {};
    trackingKeys.forEach(key => {
      const consented = marketingTrackingKeys.includes(key)
        ? window.COMPARATEURPRO_MARKETING_CONSENT === true
        : window.COMPARATEURPRO_ANALYTICS_CONSENT === true;
      if (consented && tracking[key]) stored[key] = tracking[key];
    });
    try { sessionStorage.setItem(trackingStorageKey, JSON.stringify(stored)); } catch (_) { /* Session storage may be disabled. */ }
    decorateInternalLinks();
  };
  window.comparateurProUpdateMarketingConsent = allowed => {
    window.COMPARATEURPRO_MARKETING_CONSENT = allowed === true;
    refreshTrackingConsent();
  };
  refreshTrackingConsent();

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

  // Configure one shared CRM connector and adapt its payload/ID to each LP form.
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
    ? { title: topicFormData.title, intro: `Précisez votre besoin en ${topicFormData.category} et les protections à examiner.`, category: topicFormData.category }
    : (configs[pageName] || configs['index.html']);
  const formIntro = `${pageConfig.intro} Vos coordonnées ne seront demandées qu’à l’étape suivante.`;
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
    <div class="compare-form-copy"><span class="section-eyebrow">MISE EN RELATION EN ASSURANCE</span><h2 id="compare-form-title">${pageConfig.title}</h2><p>${formIntro}</p>
      <ul class="compare-benefits"><li>Sélectionnez votre besoin</li><li>Précisez les protections à examiner</li><li>Vos coordonnées ne sont demandées qu’à l’étape suivante</li></ul>
    </div>
    <form class="compare-form" novalidate>
      <h2 class="form-card-title" id="lead-form-label">${pageConfig.title}</h2>
      <div class="progress-header"><span class="step-label">Étape 1 sur 2 · Votre besoin</span><span class="progress-value">50 %</span></div>
      <div class="progress-track" role="progressbar" aria-label="Progression du formulaire" aria-valuemin="1" aria-valuemax="2" aria-valuenow="1"><span style="width:50%"></span></div>
      <div class="form-step is-active" data-step="1"><h3>1. Votre besoin</h3><p class="form-step-hint">Quelques précisions aideront à orienter votre demande.</p>${needsFields}${solutionsFields}<div class="form-actions"><span></span><button type="button" class="form-next">Continuer <span aria-hidden="true">→</span></button></div></div>
      <div class="form-step" data-step="2" hidden><h3>2. Vos coordonnées</h3><p class="form-step-hint">Laissez vos coordonnées pour transmettre votre demande.</p>
        <div class="field"><label for="lead-name">Nom complet <span aria-hidden="true">*</span></label><input id="lead-name" name="nom" autocomplete="name" required maxlength="100" placeholder="Votre nom et prénom"></div>
        <div class="field"><label for="lead-company">Entreprise <span aria-hidden="true">*</span></label><input id="lead-company" name="entreprise" autocomplete="organization" required maxlength="120" placeholder="Nom de votre entreprise"></div>
        <div class="field"><label for="lead-email">E-mail professionnel <span aria-hidden="true">*</span></label><input id="lead-email" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="vous@entreprise.fr"></div>
        <div class="field"><label for="lead-phone">Téléphone <span aria-hidden="true">*</span></label><input id="lead-phone" name="telephone" type="tel" autocomplete="tel" inputmode="tel" pattern="[+0-9(). -]{8,20}" required maxlength="20" placeholder="Votre numéro"></div>
        <div class="privacy-field"><input id="lead-consent" name="consentement" type="checkbox" required><label for="lead-consent">J’accepte l’utilisation de ces informations pour répondre à ma demande et leur transmission aux destinataires indiqués dans la <a id="lead-privacy" target="_blank" rel="noopener">notice de confidentialité</a>. <span aria-hidden="true">*</span></label></div>
        <p class="form-unavailable" id="form-unavailable-note" role="status">Le service de mise en relation ne peut pas recevoir les demandes pour le moment. Vos coordonnées ne sont pas collectées.</p>
        <div class="form-actions"><button type="button" class="form-back">← Retour</button><button type="submit" class="form-submit">Envoyer ma demande <span aria-hidden="true">→</span></button></div>
      </div>
      <p class="form-feedback" role="status" aria-live="polite"></p>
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
  form.querySelectorAll('.form-step input, .form-step select').forEach(field => {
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
  const crmEndpoint = leadConfig.crmEndpoint || standardCrmEndpointDefault;
  const sheetsEndpoint = leadConfig.sheetsEndpoint || standardSheetsEndpointDefault;
  const crmMode = leadConfig.crmMode || 'nocors';
  const crmSuffixByForm = {
    'protection-activite.html': 'b',
    'assurance-dirigeant.html': 'c',
    'assurance-salaries.html': 'd',
    'assurance-credit.html': 'e',
    'outre-mer.html': 'f'
  };
  const breadcrumbLinks = [...document.querySelectorAll('.page-breadcrumb a[href]')];
  const breadcrumbCrmSuffix = breadcrumbLinks
    .map(link => new URL(link.href, window.location.href).pathname.split('/').pop())
    .map(parentPage => crmSuffixByForm[parentPage])
    .find(Boolean);
  const crmSuffix = crmSuffixByForm[pageName] || breadcrumbCrmSuffix || 'a';
  const crmFormIdBase = leadConfig.crmFormIdBase || 'a90175559945824';
  const defaultCrmFormId = `${crmFormIdBase}${crmSuffix}`;
  const crmFormId = (leadConfig.crmFormIds && leadConfig.crmFormIds[pageConfig.category]) || leadConfig.crmFormId || defaultCrmFormId;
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
  const smsRequiredByConfig = leadConfig.requireSmsVerification !== false;
  const smsConfigured = !smsRequiredByConfig || Boolean(leadConfig.smsEndpoint || window.SMS_VERIFICATION_CONFIG?.apiUrl);
  const crmCanConfirm = Boolean(crmEndpoint && crmFormId && crmMode === 'cors');
  const integrationReady = Boolean((sheetsEndpoint || crmCanConfirm) && smsConfigured && privacyLink?.hasAttribute('href'));
  const contactStep = form.querySelector('[data-step="2"]');
  const unavailableNote = form.querySelector('#form-unavailable-note');
  if (!integrationReady) {
    contactStep.querySelectorAll('input, select, textarea').forEach(field => { field.disabled = true; });
    form.querySelector('.form-submit').disabled = true;
  } else {
    unavailableNote.hidden = true;
    const contactHint = contactStep.querySelector('.form-step-hint');
    if (contactHint) contactHint.textContent = 'Vos coordonnées seront transmises au service indiqué dans la notice après votre accord.';
  }
  let gtmLoaded = false;
  const ensureGtmLoaded = () => {
    if (gtmLoaded || !(window.COMPARATEURPRO_ANALYTICS_CONSENT || window.COMPARATEURPRO_MARKETING_CONSENT) || !/^GTM-[A-Z0-9]+$/.test(leadConfig.gtmId || '')) return;
    gtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(leadConfig.gtmId)}`;
    document.head.appendChild(script);
  };
  const updateMarketingAttributionConsent = window.comparateurProUpdateMarketingConsent;
  window.comparateurProUpdateAnalyticsConsent = allowed => {
    window.COMPARATEURPRO_ANALYTICS_CONSENT = allowed === true;
    window.gtag('consent', 'update', { analytics_storage: window.COMPARATEURPRO_ANALYTICS_CONSENT ? 'granted' : 'denied' });
    refreshTrackingConsent();
    ensureGtmLoaded();
  };
  window.comparateurProUpdateMarketingConsent = allowed => {
    window.COMPARATEURPRO_MARKETING_CONSENT = allowed === true;
    if (typeof updateMarketingAttributionConsent === 'function') updateMarketingAttributionConsent(allowed);
    window.gtag('consent', 'update', {
      ad_storage: window.COMPARATEURPRO_MARKETING_CONSENT ? 'granted' : 'denied',
      ad_user_data: window.COMPARATEURPRO_MARKETING_CONSENT ? 'granted' : 'denied',
      ad_personalization: window.COMPARATEURPRO_MARKETING_CONSENT ? 'granted' : 'denied'
    });
    ensureGtmLoaded();
  };
  const saveCookieChoices = (analytics, marketing) => {
    const choice = { choiceMade: true, analytics: analytics === true, marketing: marketing === true, savedAt: new Date().toISOString() };
    try { localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(choice)); } catch (_) { /* Consent still applies in-memory for this page view. */ }
    window.comparateurProUpdateAnalyticsConsent(choice.analytics);
    window.comparateurProUpdateMarketingConsent(choice.marketing);
  };
  const showCookiePreferences = () => {
    const existingBanner = document.getElementById('comparateurpro-cookie-banner');
    if (existingBanner) {
      existingBanner.hidden = false;
      document.querySelectorAll('.cp-cookie-settings').forEach(button => { button.hidden = true; });
      existingBanner.querySelector('[data-choice="save"]')?.focus();
      return;
    }
    const style = document.createElement('style');
    style.id = 'comparateurpro-cookie-style';
    style.textContent = '.cp-cookie-banner{position:fixed;z-index:9999;inset:auto 0 0;background:#fff;color:#152b45;box-shadow:0 -8px 28px #10294326;border-top:1px solid #d8e1eb;padding:18px 22px;font:14px/1.5 Arial,sans-serif}.cp-cookie-inner{max-width:1120px;margin:auto;display:grid;grid-template-columns:minmax(220px,1.2fr) minmax(220px,1fr) auto;gap:18px;align-items:center}.cp-cookie-banner p{margin:5px 0}.cp-cookie-options{display:grid;gap:6px}.cp-cookie-actions{display:flex;gap:8px;flex-wrap:wrap}.cp-cookie-actions button,.cp-cookie-settings{border:1px solid #1b5fd9;border-radius:5px;padding:9px 12px;font-weight:600;cursor:pointer}.cp-cookie-actions button{background:#1b5fd9;color:#fff}.cp-cookie-actions button[data-choice=reject]{background:#fff;color:#1b5fd9}.cp-cookie-settings{position:fixed;z-index:9998;bottom:12px;left:12px;background:#fff;color:#1b5fd9}.cp-cookie-banner[hidden],.cp-cookie-settings[hidden]{display:none}@media(max-width:760px){.cp-cookie-inner{grid-template-columns:1fr}.cp-cookie-actions button{flex:1}}';
    if (!document.getElementById(style.id)) document.head.appendChild(style);
    const banner = document.createElement('section');
    banner.id = 'comparateurpro-cookie-banner';
    banner.className = 'cp-cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Préférences de confidentialité');
    banner.innerHTML = `<div class="cp-cookie-inner"><div><strong>Vos préférences de confidentialité</strong><p>Choisissez si ComparateurPro peut utiliser des traceurs de mesure d’audience et de publicité. Votre choix peut être modifié ultérieurement.</p><a href="${privacyLink.href}" target="_blank" rel="noopener">Politique de confidentialité</a></div><div class="cp-cookie-options"><label><input type="checkbox" data-consent="analytics"> Mesure d’audience</label><label><input type="checkbox" data-consent="marketing"> Publicité et attribution des campagnes</label></div><div class="cp-cookie-actions"><button type="button" data-choice="reject">Tout refuser</button><button type="button" data-choice="save">Enregistrer</button><button type="button" data-choice="accept">Tout accepter</button></div></div>`;
    document.body.appendChild(banner);
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'cp-cookie-settings';
    settings.textContent = 'Cookies';
    settings.setAttribute('aria-label', 'Modifier les préférences de cookies');
    settings.hidden = true;
    document.body.appendChild(settings);
    document.querySelectorAll('.cp-cookie-settings').forEach(button => { button.hidden = true; });
    const close = (analytics, marketing) => {
      saveCookieChoices(analytics, marketing);
      banner.hidden = true;
      settings.hidden = false;
    };
    banner.querySelector('[data-choice="reject"]').addEventListener('click', () => close(false, false));
    banner.querySelector('[data-choice="accept"]').addEventListener('click', () => close(true, true));
    banner.querySelector('[data-choice="save"]').addEventListener('click', () => close(banner.querySelector('[data-consent="analytics"]').checked, banner.querySelector('[data-consent="marketing"]').checked));
    settings.addEventListener('click', () => {
      banner.querySelector('[data-consent="analytics"]').checked = window.COMPARATEURPRO_ANALYTICS_CONSENT === true;
      banner.querySelector('[data-consent="marketing"]').checked = window.COMPARATEURPRO_MARKETING_CONSENT === true;
      banner.hidden = false;
      settings.hidden = true;
      banner.querySelector('[data-choice="save"]').focus();
    });
  };
  if (storedConsent.choiceMade === true || externalConsentWasSet) {
    window.comparateurProUpdateAnalyticsConsent(window.COMPARATEURPRO_ANALYTICS_CONSENT === true);
    window.comparateurProUpdateMarketingConsent(window.COMPARATEURPRO_MARKETING_CONSENT === true);
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'cp-cookie-settings';
    settings.textContent = 'Cookies';
    settings.setAttribute('aria-label', 'Modifier les préférences de cookies');
    document.body.appendChild(settings);
    settings.addEventListener('click', showCookiePreferences);
  } else {
    showCookiePreferences();
  }
  const pushTrackingEvent = (eventName, extra = {}) => {
    if (window.COMPARATEURPRO_ANALYTICS_CONSENT === true) window.dataLayer.push({ event: eventName, page_path: window.location.pathname, ...extra });
  };
  let formStarted = false;
  let formViewed = false;
  if (form) {
    const feedback = form.querySelector('.form-feedback');
    form.addEventListener('sms-verifie', event => {
      if (event.detail && Number.isFinite(event.detail.elapsedMs)) pushTrackingEvent('sms_verification_success', { verification_duration_ms: event.detail.elapsedMs });
    });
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
    let activeStepNumber = 1;
    const setStep = number => {
      activeStepNumber = number;
      form.querySelectorAll('.form-step').forEach(step => {
        const active = Number(step.dataset.step) === number;
        step.hidden = !active;
        step.classList.toggle('is-active', active);
      });
      const progress = form.querySelector('.progress-track');
      const progressPercent = Math.round(number / 2 * 100);
      progress.setAttribute('aria-valuenow', String(number));
      progress.querySelector('span').style.width = `${progressPercent}%`;
      form.querySelector('.step-label').textContent = `Étape ${number} sur 2 · ${['Votre besoin', 'Vos coordonnées'][number - 1]}`;
      form.querySelector('.progress-value').textContent = `${progressPercent} %`;
      feedback.textContent = '';
      feedback.classList.remove('is-error', 'is-success');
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
      if (form.dataset.submitting === 'true') return;
      if (activeStepNumber !== 2) {
        if (validateStep(activeStepNumber)) setStep(2);
        return;
      }
      if (!validateStep(2)) return;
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
      const phone = form.querySelector('[name="telephone"]');
      const verification = window.smsVerification;
      const smsRequired = config.requireSmsVerification !== false;
      if (smsRequired && (!verification || !verification.estVerifie(phone.value))) {
        feedback.textContent = 'Vérifiez ce numéro par SMS avant l’envoi de votre demande.';
        feedback.classList.add('is-error');
        const smsWidget = form.querySelector('.sms-verification');
        if (smsWidget && typeof smsWidget.scrollIntoView === 'function') smsWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
        form.querySelector('.sms-verification .sms-send')?.focus();
        return;
      }
      form.dataset.submitting = 'true';
      const submit = form.querySelector('.form-submit');
      submit.disabled = true;
      submit.textContent = 'Envoi en cours…';
      feedback.classList.remove('is-error');
      const submissionStartedAt = performance.now();
      const formValues = Object.fromEntries(new FormData(form).entries());
      const fullName = String(formValues.nom || '').trim();
      const leadId = form.dataset.leadId || (window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
      form.dataset.leadId = leadId;
      const submittedTracking = Object.fromEntries(Object.entries(tracking).filter(([key]) => marketingTrackingKeys.includes(key)
        ? window.COMPARATEURPRO_MARKETING_CONSENT === true
        : window.COMPARATEURPRO_ANALYTICS_CONSENT === true));
      const data = {
        ...submittedTracking,
        ...formValues,
        nom: fullName,
        prenom: '',
        nom_complet: fullName,
        societe: formValues.entreprise || '',
        mail: String(formValues.email || '').trim().toLowerCase(),
        telephone_verifie: smsRequired ? 'oui' : 'non',
        categorie: pageConfig.category,
        source: submittedTracking.ltm_source || submittedTracking.utm_source || submittedTracking.source || config.source || '',
        categorie_page: pageConfig.category,
        page_url: window.location.origin + window.location.pathname,
        date_demande: new Date().toISOString(),
        consentement: 'oui'
      };
      const crmPayload = { payload: { formId: crmFormId, id: leadId, data } };
      const sheetPayload = {
        form_id: crmFormId || 'comparateurpro-referral',
        id_lead: leadId,
        categorie_page: pageConfig.category,
        civilite: '',
        nom: data.nom,
        prenom: data.prenom,
        nom_complet: fullName,
        societe: data.societe,
        mail: data.mail,
        telephone: data.telephone,
        telephone_verifie: data.telephone_verifie,
        besoin: formValues.besoin || '',
        solution: formValues.solution || '',
        source: data.source,
        page_url: data.page_url,
        date_demande: data.date_demande,
        consentement: 'oui',
        ...Object.fromEntries(Object.entries(submittedTracking).filter(([, value]) => Boolean(value)))
      };
      const confirmedDelivery = (endpointValue, body, mode) => {
        if (!endpointValue) return Promise.reject(new Error('Destination non configurée'));
        let endpoint;
        try { endpoint = new URL(endpointValue, window.location.href); }
        catch (_) { return Promise.reject(new Error('URL de destination invalide')); }
        if (endpoint.protocol !== 'https:' && endpoint.origin !== window.location.origin) return Promise.reject(new Error('Destination non sécurisée'));
        const serialized = JSON.stringify(body);
        if (mode !== 'cors') {
          try {
            if (navigator.sendBeacon && navigator.sendBeacon(endpoint.href, new Blob([serialized], { type: 'text/plain;charset=UTF-8' }))) {
              return Promise.reject(new Error('Envoi CRM non confirmé par le serveur'));
            }
          } catch (_) { /* Fall through to keepalive fetch. */ }
          return fetch(endpoint.href, { method: 'POST', mode: 'no-cors', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: serialized, keepalive: true })
            .then(() => Promise.reject(new Error('Envoi non confirmé')));
        }
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? window.setTimeout(() => controller.abort(), 8000) : null;
        return fetch(endpoint.href, { method: 'POST', mode: 'cors', credentials: 'omit', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: serialized, signal: controller?.signal })
          .then(async response => {
            const result = await response.json().catch(() => null);
            if (!response.ok || !(result?.success === true || result?.status === 'ok')) throw new Error(`Réponse non confirmée (${response.status})`);
            return result;
          }).finally(() => { if (timer) window.clearTimeout(timer); });
      };
      const deliverSheet = () => {
        if (!sheetsEndpoint) return Promise.reject(new Error('Google Sheets non configuré'));
        let endpoint;
        try { endpoint = new URL(sheetsEndpoint, window.location.href); }
        catch (_) { return Promise.reject(new Error('URL Google Sheets invalide')); }
        if (endpoint.protocol !== 'https:' && endpoint.origin !== window.location.origin) return Promise.reject(new Error('Destination non sécurisée'));
        const body = new URLSearchParams();
        Object.entries(sheetPayload).forEach(([key, value]) => body.set(key, String(value ?? '')));
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? window.setTimeout(() => controller.abort(), 8000) : null;
        return fetch(endpoint.href, { method: 'POST', mode: 'cors', credentials: 'omit', body, signal: controller?.signal })
          .then(async response => {
            const result = await response.json().catch(() => null);
            if (!response.ok || result?.status !== 'ok') throw new Error(`Réponse Sheets non confirmée (${response.status})`);
            return result;
          }).finally(() => { if (timer) window.clearTimeout(timer); });
      };
      const deliveries = [];
      if (crmFormId) deliveries.push(confirmedDelivery(crmEndpoint, crmPayload, crmMode));
      if (config.sheetsEndpoint) deliveries.push(deliverSheet());
      try {
        if (!deliveries.length) throw new Error('Aucune destination active');
        await Promise.any(deliveries);
        feedback.textContent = 'Votre demande a été transmise au service configuré. Chaque assureur reste libre de l’étudier et de vous répondre.';
        feedback.classList.add('is-success');
        form.querySelectorAll('.form-step').forEach(step => { step.hidden = true; });
        form.querySelector('.progress-header').hidden = true;
        form.querySelector('.progress-track').hidden = true;
        pushTrackingEvent('formulaire_lead', { form_id: crmFormId, form_name: `ComparateurPro ${pageConfig.category}`, lead_type: 'standard', telephone_verifie: data.telephone_verifie === 'oui', categorie: pageConfig.category, submission_duration_ms: Math.round(performance.now() - submissionStartedAt) });
      } catch (_) {
        feedback.textContent = 'Nous n’avons pas pu confirmer la transmission. Vérifiez votre connexion puis réessayez ou contactez le site.';
        feedback.classList.add('is-error');
      } finally {
        form.dataset.submitting = 'false';
        if (!form.querySelector('.progress-header').hidden) {
          submit.disabled = false;
          submit.innerHTML = 'Envoyer ma demande <span aria-hidden="true">→</span>';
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

  if (homeHeroGrid && 'IntersectionObserver' in window) {
    const homeRevealTargets = [...document.querySelectorAll('.needs, .c-teaser, .carousel, .c-tabs, .c-accordion')];
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    homeRevealTargets.forEach((target, index) => {
      target.classList.add('cp-home-reveal');
      target.style.setProperty('--cp-reveal-delay', `${Math.min(index % 4, 3) * 90}ms`);
      revealObserver.observe(target);
    });
  }

  const makeConversionCta = (position) => {
    const section = document.createElement('section');
    section.className = `conversion-cta conversion-cta-${position}`;
    section.setAttribute('aria-label', 'Préparation d’une demande de mise en relation avec un assureur');
    section.innerHTML = `<div class="container conversion-cta-inner"><div><span class="section-eyebrow">MISE EN RELATION EN ASSURANCE</span><h2>Présentez votre besoin aux assureurs</h2><p>Après transmission, un ou plusieurs assureurs peuvent étudier votre demande selon les partenaires disponibles ; chacun décide librement des suites à donner.</p></div><a class="conversion-cta-button" href="#demande">Préparer ma demande <span aria-hidden="true">→</span></a></div>`;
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
