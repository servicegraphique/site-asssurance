# Préparation de l’intégration du formulaire ComparateurPro

## État constaté dans le dépôt

Le site est statique. Il comprend 23 pages dédiées aux garanties secondaires, 4 pages métiers (start-ups, associations, sport et franchises) et 2 vues d’ensemble dédiées aux professionnels et entreprises. Chaque formulaire comporte trois étapes : choix du besoin, choix des solutions puis coordonnées complètes ; tous les champs des trois étapes sont obligatoires. L’audit des fichiers ne révèle ni endpoint de devis, ni CRM, ni service de notification, ni configuration GTM/Google Analytics, ni politique de confidentialité ou mentions légales associées au formulaire. Sans configuration documentée, les champs de coordonnées restent désactivés et aucune donnée personnelle n’est collectée ou envoyée. Une demande n’est confirmée qu’après une réponse positive du service réel.

## Configuration front-end attendue

Après validation des mentions et du traitement des données, définir avant `script.js` la configuration ci-dessous (remplacer chaque valeur par une configuration réelle ; ne pas livrer les valeurs d’exemple) :

```html
<script>
  window.COMPARATEURPRO_CONFIG = {
    endpoint: 'https://api.example.fr/leads',
    privacyUrl: 'https://www.example.fr/confidentialite',
    controllerName: 'Raison sociale et adresse du responsable de traitement',
    recipientsDescription: 'Destinataires exacts / catégories de partenaires qui recevront la demande',
    retentionPeriod: 'Durée et critères de conservation validés par le DPO'
  };
</script>
```

Tous les champs sont obligatoires. Cette configuration ne crée pas de connectivité à elle seule : l’endpoint doit exister et appliquer l’authentification, les règles anti-abus, le consentement, les durées de conservation, les droits des personnes et la transmission CRM autorisée côté serveur.

## Contrat d’API attendu

- Requête `POST` JSON via HTTPS (ou même origine), `Content-Type: application/json`.
- Champs saisis : `categorie_page`, `besoin` et les champs de qualification disponibles selon la page, `nom`, `entreprise`, `email`, `telephone`, `consentement`.
- Attribution : `ltm_source`, `ltm_category`, `ltm_typ`, `gclid`, `msclkid` (uniquement s’ils existent dans l’URL), ainsi que `page_url` et `date_demande`.
- Métadonnées de consentement : responsable, destinataires, durée de conservation et URL de notice. Le serveur doit enregistrer le consentement et les informations de version/horodatage utiles selon l’avis du DPO.
- Le serveur répond avec un statut 2xx et JSON `{ "success": true }` seulement après réception effective. Tout autre statut ou réponse est traité comme un échec ; l’interface ne confirme pas la demande.
- Les champs personnels ne doivent pas être envoyés aux outils d’analytics. Événements prêts, sans donnée personnelle : `comparison_form_view`, `comparison_form_start`, `comparison_form_submit_attempt`, `comparison_cta_click` et `lead_form_success`, poussés uniquement si GTM a initialisé `dataLayer`. Valider le plan de marquage et le consentement avec l’équipe analytics avant activation.
- Le nombre de partenaires, les avis clients et la notice de confidentialité doivent être validés avant toute publication. Ces repères ne sont pas affichés dans les formulaires ; ne publier que des preuves et documents vérifiés.

## Éléments requis avant mise en production

1. Endpoint réel et spécification (authentification, anti-spam, limites, CORS si nécessaire, environnements de test/production).
2. Responsable de traitement, destinataires/assureurs ou partenaires effectivement destinataires, base légale, finalités, durée de conservation, droits, contact DPO et politique de confidentialité validés juridiquement.
3. Mentions légales, gestion des cookies/consentement existants et politique de traceurs. Aucun conteneur GTM ou mécanisme de consentement n’est présent dans ce dépôt.
4. Mapping CRM, règles de routage par catégorie/territoire, emails de notification et gestion des erreurs côté back-office. Aucune intégration CRM ou email n’a été détectée.
5. Plan de mesure et noms d’événements GTM convenus. Aucune balise GTM/Analytics n’a été détectée ; aucune balise n’a été inventée.
