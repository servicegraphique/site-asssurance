# Rapport d’assurance qualité — mini-site ComparateurPro

## Synthèse

Audit statique et tests DOM effectués sur les **43 pages HTML**. Les liens internes et ressources locales contrôlés ne révèlent pas de destination manquante. Les 43 pages initialisent leur formulaire et les menus/formulaires ont été exercés avec des simulations DOM.

Une incohérence a été corrigée : le JavaScript activait l’ouverture des menus au survol dès 801 px, alors que le CSS remplace la navigation desktop par le menu replié jusqu’à 1100 px. Le survol est maintenant réservé aux écrans desktop à partir de 1101 px.

**Limite importante :** aucun navigateur graphique utilisable n’était disponible pour les tests de rendu. Chromium a été tenté, mais son démarrage a échoué faute de la bibliothèque système `libnspr4.so`. Les observations responsive ci-dessous sont donc une revue des règles CSS et des simulations DOM, pas une validation visuelle réelle aux dimensions indiquées.

## Tests effectués et résultats

### Menu et navigation

- Inspection des gestionnaires et attributs ARIA : boutons de menu associés à des panneaux existants, `aria-expanded` initialisé, libellés de navigation présents et liens « Toute la protection… » disponibles dans les panneaux.
- Simulations DOM à 1440, 1024 et 390 px : ouverture/fermeture au clic du menu mobile, ouverture/fermeture des sous-menus, fermeture avec Échap et restitution du focus au bouton.
- Simulation du survol et de la sortie du menu à 1440 px.
- Vérification des liens de synthèse de menus et de leurs destinations locales.
- Résultat : interactions testées conformes après alignement du seuil desktop sur le breakpoint CSS.

### Maillage interne

- Analyse des liens locaux de 43 pages : **1 852 références internes vérifiées, aucune destination de fichier manquante**.
- Requêtes HTTP locales des 43 documents servis : **43 réponses 200**.
- Vérification des fragments HTML : aucune ancre locale cassée hors `#demande`.
- Les liens `#demande` sont créés dynamiquement par `script.js` : les 43 pages ont été initialisées sous JSDOM et toutes possèdent leur cible après exécution du script.
- Analyse du graphe : aucune page sans lien entrant et aucune page inaccessible depuis l’accueil.
- Vérification des ressources locales HTML/CSS : aucun chemin manquant.
- Les URL externes ne font pas l’objet d’une vérification réseau dans cet audit.

### Responsive

- Revue des règles et points de rupture dans `style.css`, `pages.css` et `compare.css` : notamment 1100, 700, 650, 600 et 390 px.
- La navigation CSS devient repliée à 1100 px et moins; le survol JavaScript ne s’active désormais qu’à partir de 1101 px.
- Simulations DOM avec contextes de largeur 1440, 1024 et 390 px.
- **Non effectué :** inspection visuelle, captures ou mesures de débordement dans un vrai navigateur aux résolutions desktop, tablette et mobile. Aucun défaut visuel n’est déclaré absent sur cette seule base.

### Conversion et formulaires

- Initialisation du JavaScript et du formulaire dynamique sur les **43 pages**, sans exception ni erreur d’exécution remontée par JSDOM.
- Parcours étape 1 → étape 2 avec données valides : **43/43 transitions réussies**.
- Validation avec champs requis incomplets : **43/43 parcours bloqués à l’étape 1**.
- Parcours retour étape 2 → étape 1 testé sur une page représentative.
- Aucune soumission réelle, vérification SMS réelle ou transaction CRM n’a été tentée; les services distants n’ont donc pas été validés.

### Qualité technique, ressources et métadonnées

- `node --check script.js` et `node --check sms-verification.js` : réussis.
- Contrôle de syntaxe des diff Git : `git diff --check` réussi.
- Vérification des 43 pages : attribut `lang`, titre, description et viewport présents; JSON-LD valide; aucun ID dupliqué détecté.
- Ressources locales référencées : aucune manquante.
- Ressource notable : `assets/layout.css` pèse **1 142 689 octets** non compressés; son flux gzip local calculé est d’environ **139 805 octets**. Son transfert réel dépend de la configuration serveur et n’a pas été mesuré. Ce fichier est référencé par la page d’accueil.
- Quelques anciens fichiers JPG et le fichier de licence ne sont référencés par aucune page ou feuille CSS; ils ne sont donc pas chargés par les références locales contrôlées et ont été laissés en place.
- Aucun audit Lighthouse, profilage réseau réel ou mesure Core Web Vitals n’a été effectué.

## Problème détecté et correction appliquée

- **Détection :** seuil JavaScript du survol à 801 px incompatible avec le menu CSS replié jusqu’à 1100 px. Sur les écrans intermédiaires avec souris, le survol pouvait donc déclencher un panneau alors que la navigation était dans son mode replié.
- **Correction :** seuil de survol passé à 1101 px dans `script.js`. Le clic et le clavier restent disponibles à toutes les largeurs.
- Aucun défaut de lien local, de ressource locale, de métadonnée ou d’initialisation de formulaire n’a été constaté lors des contrôles réalisés.

## Pages créées et modifiées

- **Page créée :** `QA-REPORT.md` — ce rapport.
- **Pages HTML créées ou modifiées :** aucune.
- **Fichier fonctionnel modifié :** `script.js` — ajustement du seul seuil responsive du survol.

## Fonctionnalités préservées

- Liens, parcours et destinations de navigation existants.
- Ouverture des sous-menus au clic et au clavier; liens directs « Toute la protection… ».
- Génération des formulaires, champs, étapes, validation, consentement et messages existants.
- Intégrations CRM/SMS, attribution, événements de tracking et gestion du consentement; aucune modification de ces blocs n’a été effectuée.
- Structure visuelle et contenus des pages.

## Points restant à valider

1. Refaire une passe visuelle réelle avec un navigateur sur desktop, tablette, mobile et petits écrans, en particulier les pages comportant le formulaire dans le hero et les tables éditoriales.
2. Vérifier les erreurs console et les débordements de layout dans un navigateur graphique.
3. Tester le parcours SMS et la soumission CRM avec un environnement de test autorisé, sans envoyer de vraie demande de prospect.
4. Exécuter un audit de performance (réseau, compression réellement servie, Lighthouse/Core Web Vitals) et décider si la feuille `assets/layout.css` peut être réduite sans régression.
5. Vérifier la disponibilité des destinations externes importantes, notamment la politique de confidentialité, depuis l’environnement de production.
