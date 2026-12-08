# Intégrations du formulaire ComparateurPro

Le formulaire réutilise les mécanismes de la LP de référence, adaptés au parcours de mise en relation : attribution des paramètres d'URL, dépôt CRM et Google Sheets en parallèle, événements compatibles GTM et contrôle SMS. Le parcours a été ramené de trois écrans à deux. Les informations personnelles restent désactivées tant qu'une configuration de traitement et une notice ne sont pas fournies.

## État de production

Le CRM est traité comme un connecteur standard commun aux LP : l'endpoint HelloLead de la référence est utilisé par défaut, et les réponses de chaque formulaire sont envoyées avec leur catégorie et leurs champs de qualification. Les formulaires utilisent la base d'identifiant propre à ce site `a90175559945824` et les suffixes `a` à `f`; la section de formulaire sélectionne le suffixe automatiquement : `a` général, `b` activité, `c` dirigeant, `d` salariés, `e` crédit, `f` Outre-mer. Enregistrer ces six IDs dans le CRM avant les tests de production. Les pages détaillées héritent du formulaire parent indiqué dans leur fil d’Ariane. Les IDs calculés sont remplaçables via `crmFormIdBase`, `crmFormId` ou `crmFormIds`. Confirmer que la base et le routage sont bien enregistrés côté CRM : la référence TNS contient des identifiants contradictoires, mais le code du site suit le format commun indiqué. Les valeurs Sheets, responsable de traitement, destinataires, durée de conservation et notice restent à configurer. Les formulaires gardent les coordonnées désactivées jusqu'à ce que la configuration de traitement soit complète. Le module SMS reprend le contrat de la référence, mais aucun endpoint SMS n'est activé par défaut. Les tests CORS, les quotas, la couverture territoriale et la réception réelle restent à confirmer avant activation.

Ne pas déclarer les intégrations opérationnelles sur la seule base d'un test navigateur. Vérifier avec les responsables du CRM, de la feuille et du traitement des données, puis faire des essais réels sur le domaine de production.

## Configuration nécessaire

Définir `window.COMPARATEURPRO_CONFIG` dans chaque page, avant `script.js`, avec des valeurs approuvées. `crmEndpoint` est facultatif car l'endpoint CRM commun de référence est le défaut. Les IDs par défaut sont dérivés de `crmFormIdBase` (base fournie, suffixe section a à f); `crmFormId` permet un ID commun, et `crmFormIds` une surcharge par catégorie. Aucun secret ou jeton privilégié ne doit être placé dans le navigateur.

```html
<script>
  window.COMPARATEURPRO_CONFIG = {
    crmMode: 'nocors',
    crmFormIdBase: 'a90175559945824',
    crmFormIds: { 'Assurance-crédit': 'a90175559945824e' },
    sheetsEndpoint: 'https://script.google.com/macros/s/DEPLOIEMENT_CONFIRME/exec',
    smsEndpoint: 'https://votre-service-sms.example/verification',
    requireSmsVerification: true,
    gtmId: 'GTM-IDENTIFIANT_CONFIRME',
    privacyUrl: 'https://www.example.fr/confidentialite',
    controllerName: 'Responsable de traitement vérifié',
    recipientsDescription: 'Destinataires ou catégories de destinataires validés',
    retentionPeriod: 'Durée et critères de conservation validés'
  };
</script>
```

Au moins un transport doit confirmer la réception avant d'afficher le succès. Pour un CRM seul, le mode `cors` est requis et la réponse doit être HTTP 2xx avec JSON `{ "success": true }` ou `{ "status": "ok" }`. Le mode CRM standard par défaut est non-CORS, comme dans la LP de référence (`sendBeacon` ou `no-cors`) : le navigateur ne peut pas confirmer la réception et ce transport ne suffit pas seul. Utiliser Google Sheets comme confirmation secondaire, ou passer en `cors` uniquement si le CRM prend effectivement en charge CORS. Google Sheets attend une réponse JSON HTTP 2xx `{ "status": "ok" }`. Les deux destinations sont lancées simultanément; le succès de l'une permet de poursuivre sans attendre l'autre. Les envois utilisent le même identifiant de demande pour permettre la déduplication côté serveur.

Le payload CRM suit l'enveloppe standard `{ payload: { formId, id, data } }`. L'ID se résout d'abord via `crmFormIds[catégorie]`, puis `crmFormId`; les champs reçus incluent le besoin, les réponses/qualifications propres à la page, l'entreprise, le contact, la source et `categorie_page`. Le payload Sheets est plat, compatible avec les noms de champs du formulaire et inclut la catégorie, le besoin, la source, l'URL de page et l'identifiant de demande. Adapter ou vérifier le mapping de la feuille avant production. L'endpoint doit faire la validation, la limitation de débit, l'anti-abus, le routage, la déduplication, l'audit du consentement et les suppressions côté serveur.

## Vérification SMS

`verification-sms.js` implémente le contrat de la référence : envoi et vérification de codes à six chiffres, délai de renvoi, invalidation après modification du numéro, et blocage de l'envoi du lead tant que le numéro n'est pas vérifié. Le module accepte des mobiles français métropolitains 06/07. Confirmer que le service couvre les numéros ultramarins concernés par les pages du site; sinon, étendre le service avant d'imposer cette vérification à ces visiteurs. Les codes et numéros ne doivent pas être envoyés dans GTM.

## Attribution et GTM

Les valeurs `utm_*`, `ltm_*`, `source`, `categorie`, `user` et les identifiants de clic (`gclid`, `gbraid`, `wbraid`, `fbclid`, `msclkid`, `ttclid`) sont lus depuis la query string et le fragment URL. Elles ne sont persistées, propagées aux liens internes ou jointes au lead qu'après le consentement correspondant : appeler `window.comparateurProUpdateAnalyticsConsent(true/false)` pour les paramètres d'analytics, et `window.comparateurProUpdateMarketingConsent(true/false)` pour les identifiants publicitaires. Le consentement au formulaire autorise le traitement de la demande, mais n'active pas à lui seul analytics ou marketing. Aucun champ de contact n'est ajouté à `dataLayer`.

Le code prépare les événements sans données personnelles : `referral_form_view`, `referral_form_start`, `referral_form_submit_attempt`, `referral_cta_click` et `formulaire_lead`; des durées de vérification et de soumission y sont jointes sans information de contact. Il crée une file `dataLayer`, mais ne charge pas GTM automatiquement. Après installation d'un mécanisme de consentement, celui-ci peut appeler `window.comparateurProUpdateAnalyticsConsent(true)` uniquement après l'accord analytics; un refus ou l'absence de décision ne charge pas le conteneur. Renseigner un `gtmId` confirmé. Le conteneur `GTM-53SH7D7F` figurant dans la LP de référence n'est pas activé sur ce site.

## Rapidité et QA

- Deux écrans au lieu de trois; les questions de qualification sont regroupées dans le premier.
- La soumission empêche les doubles clics et lance CRM et Sheets en parallèle.
- Le formulaire attend une première confirmation positive plutôt que la réponse la plus lente. Les transports `no-cors` sont explicitement non confirmés.
- Tester les variantes catégorie, les liens internes avec paramètres, l'échec réseau, le service SMS, les erreurs CRM/Sheets, les doubles clics et les résultats de chaque destination.
- Chronométrer de l'envoi du code à la confirmation, et du clic final à la première confirmation. Un objectif de latence réel doit être mesuré avec les services de production.
- Vérifier en prévisualisation GTM les seuls événements convenus et l'absence de nom, email ou téléphone.
