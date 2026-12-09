# Intégrations du formulaire ComparateurPro

Les formulaires des 43 pages partagent un connecteur CRM et adaptent l'ID hérité et les qualifications à la page. La page carrefour `protection-sociale-tns.html` qualifie le statut et la protection recherchée, puis hérite du suffixe dirigeant `c` via son fil d’Ariane. Les coordonnées ne sont plus bloquées par l'absence d'une configuration inline : les valeurs par défaut réutilisent les services documentés dans la LP de référence. Les coordonnées ne sont soumises qu'après accord explicite dans le formulaire.

## Valeurs par défaut

- **CRM HelloLead** : `https://mc.hellolead.pro/mon_compte/api/webflow/get_information.php`, mode `nocors`.
- **IDs CRM du site** : base `a90175559945824`, suffixes `a` général, `b` activité, `c` dirigeant, `d` salariés, `e` crédit, `f` Outre-mer. Les pages détaillées héritent du suffixe de leur page parent dans le fil d'Ariane.
- **Google Sheets** : déploiement Apps Script partagé de la référence, réponse JSON `{ "status": "ok" }` attendue.
- **SMS** : endpoint de vérification de la référence. Le module accepte les mobiles français 06/07.
- **GTM** : `GTM-53SH7D7F`, chargé après choix de consentement. Le bandeau de cookies est inclus sur toutes les pages.
- **Notice** : lien vers la politique de confidentialité ComparateurPro utilisée par la référence.

Ces paramètres reprennent la configuration et les contrats présents dans la LP de référence. Leur réponse CORS, leur réception effective et le routage des six familles d'ID CRM doivent encore être confirmés sur le domaine de production. Un test local ou une requête acceptée par `sendBeacon` ne prouve pas l'insertion du lead.

## Surcharges

Une page peut définir `window.COMPARATEURPRO_CONFIG` avant `script.js`. Les propriétés fournies remplacent les valeurs par défaut. Aucun secret ou jeton privilégié ne doit être placé dans le navigateur.

```html
<script>
  window.COMPARATEURPRO_CONFIG = {
    crmEndpoint: 'https://votre-endpoint/leads',
    crmMode: 'cors',
    crmFormIdBase: 'a90175559945824',
    crmFormIds: { 'Assurance-crédit': 'a90175559945824e' },
    sheetsEndpoint: 'https://script.google.com/macros/s/DEPLOIEMENT/exec',
    smsEndpoint: 'https://votre-service-sms.example/verification',
    gtmId: 'GTM-IDENTIFIANT',
    privacyUrl: 'https://www.comparateurpro.fr/politique-de-confidentialite-donnees-personnelles/'
  };
</script>
```

`crmFormIdBase` génère l'ID commun plus le suffixe de formulaire. `crmFormId` impose un seul ID à toutes les pages; `crmFormIds` permet une surcharge par catégorie. N'utiliser ces options que pour des IDs effectivement enregistrés dans le CRM.

## Envoi CRM et Sheets

Le CRM reçoit `{ payload: { formId, id, data } }`. Le payload contient les réponses de qualification disponibles sur la page, les champs de contact, la catégorie, l'identifiant de demande et les paramètres de campagne consentis. Les appels CRM et Sheets partent en parallèle. Sheets exige HTTP 2xx et `{ "status": "ok" }`; c'est la confirmation utilisateur par défaut.

Le CRM de référence est en `nocors` : le navigateur ne peut pas confirmer son insertion. Si Sheets n'est pas utilisé, le CRM doit réellement autoriser CORS et répondre HTTP 2xx avec `{ "success": true }` ou `{ "status": "ok" }` pour que le formulaire considère l'envoi confirmé. Le même identifiant de demande est conservé lors d'un nouvel essai pour faciliter la déduplication côté serveur.

## SMS

Le code à six chiffres est envoyé après action du visiteur, expire selon les règles du service, et le renvoi est limité. Le numéro doit être vérifié avant l'envoi du formulaire. Le format pris en charge est un mobile français métropolitain 06/07; confirmer la prise en charge des numéros ultramarins par le service SMS avant déploiement sur ces pages.

## Consentement, URL et GTM

Un bandeau offre « Tout accepter », « Tout refuser » ou la sélection analytics/marketing. Le choix est conservé dans `localStorage`. Consent Mode démarre avec analytics et publicité refusés. Analytics peut être activé via `window.comparateurProUpdateAnalyticsConsent(true/false)`; marketing via `window.comparateurProUpdateMarketingConsent(true/false)`. Les paramètres UTM/LTM ne sont mémorisés, propagés ou ajoutés au lead qu'après accord analytics; les identifiants de clic le sont après accord marketing. Nom, email et téléphone ne sont jamais envoyés dans `dataLayer`.

Événements sans données personnelles : `referral_form_view`, `referral_form_start`, `referral_form_submit_attempt`, `referral_cta_click`, `sms_verification_success` et `formulaire_lead`. Les durées mesurées sont jointes à ces événements seulement lorsque le consentement analytics est accordé.

## Vérifications de mise en production

- Vérifier que les IDs `a90175559945824a` à `a90175559945824f` sont enregistrés et routés vers les six familles correspondantes dans le CRM.
- Envoyer un lead réel de test et contrôler le CRM ainsi que la feuille partagée, y compris les réponses propres aux pages.
- Tester l'envoi et la validation SMS depuis le domaine final, y compris la couverture des territoires concernés.
- Vérifier CORS/permissions de Sheets et la réception réelle; confirmer qu'un échec d'une destination n'empêche pas l'autre.
- Vérifier en aperçu GTM que le conteneur ne se charge pas avant consentement et qu'aucune donnée de contact n'est présente.
- Vérifier la politique de confidentialité cible et le texte du consentement avec le responsable du traitement avant d'ouvrir le trafic de production.
- Mesurer le délai de l'envoi SMS et le temps entre le clic final et la première confirmation réelle.
