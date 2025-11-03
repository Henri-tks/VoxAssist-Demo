# VoxAssist - Site démo

Ce dépôt contient une petite landing page statique (multi-page) "VoxAssist" convertie depuis un prototype React/JSX vers du HTML/CSS/JS vanilla, organisée pour être facile à lire et à modifier.

Ce README explique, de façon très commentée, la structure du projet, comment tester localement, où faire les modifications les plus courantes (formulaire d'essai, analytics, icônes), et une checklist de vérification.

---

## Arborescence principale

- `index.html` — page d'accueil principale. Contient le header, hero, sections fonctionnalités, témoignages, tarifs, footer.
- `start.html` — page "Démarrer" / choix de plans.
- `trial.html` — page d'inscription pour l'essai gratuit (formulaire géré côté client, prêt pour Formspree).
- `demo.html` — page avec la démonstration (embed YouTube en mock).
- `css/style.css` — styles additionnels (animations, back-to-top, loader, petits helpers). Le styling principal est assuré via Tailwind CDN dans chaque page.
- `js/main.js` — logique JavaScript commune : menu mobile, focus-trap, reveal-on-scroll, countup, parallax léger, CTA tracking (console/dataLayer), back-to-top.

> Note : le projet utilise Tailwind via CDN pour rester léger et simple. Si vous voulez produire une build Tailwind "propre" (tree-shaken), il faudra ajouter un petit pipeline (Node.js + tailwindcss CLI) — je peux vous aider à ça.

---

## Objectifs de ce dépôt

- Fournir une landing statique simple, responsive et accessible.
- Séparer le JS/CSS pour faciliter la maintenance.
- Ajouter des micro-interactions (reveal, countup, parallax), back-to-top, et améliorations d'accessibilité (focus trap mobile, aria where possible).
- Préparer le formulaire d'essai pour un envoi réel vers Formspree (ou tout endpoint HTTP POST) tout en gardant un fallback JS simulé utile en local.

---

## Comment tester localement (très simple)

1. Ouvrir `index.html` dans un navigateur : double-cliquez sur le fichier ou drag-and-drop dans le navigateur.
   - Avantage : fonctionne hors serveur (fichiers statiques). Cependant, certaines pages peuvent nécessiter un serveur HTTP pour éviter des problèmes CORS si vous testez des POST réels.

2. Pour un test local avec un petit serveur (recommandé) :

   - Si vous avez Python 3 installé (Windows PowerShell), exécutez à la racine du projet :

```powershell
# dans le répertoire du projet (Windows PowerShell)
python -m http.server 8000
```

   - Puis ouvrez `http://localhost:8000` dans votre navigateur.

3. Tester le formulaire d'essai (`trial.html`) :
   - Par défaut, le formulaire pointe vers `https://formspree.io/f/your-form-id`. Remplacez `your-form-id` par votre identifiant Formspree réel.
   - Si vous laissez la valeur placeholder, le script client utilisera un comportement simulé (loader + message de succès) pour tester l'UX sans backend.

---

## Où modifier les éléments courants

- Changer le texte/logo : `index.html`, `start.html`, `trial.html`, `demo.html`.
- Modifier les SVG/icônes : les SVG sont inline dans les pages. Recherchez les balises `<svg>` et remplacez si nécessaire.
- CTA (tracking) : tous les boutons/cliques importants disposent d'un attribut `data-cta="..."`. Le listener dans `js/main.js` enverra un événement console + `dataLayer` + helper `sendAnalyticsEvent`. Pour lier à GA4, ajoutez votre snippet gtag et la fonction sera utilisée automatiquement.
- Formulaire d'essai : `trial.html` — modifiez l'attribut `action` pour votre endpoint Formspree ou un webhook. Le JS tentera un fetch POST vers `action` si elle contient `formspree.io`.

---

## Formspree / Formulaire

- Remplacez dans `trial.html` :

```html
<form id="trial-form" method="POST" action="https://formspree.io/f/your-form-id">
```

- Remplacez `your-form-id` par l'ID fourni par Formspree après création du formulaire.
- Comportement : le formulaire essaie un `fetch()` POST avec `Accept: application/json` (Formspree retourne JSON lorsque cette en-tête est présente). Si la requête réussit, le message de confirmation est affiché.
- Fallback : si `action` ne contient pas `formspree.io`, le script fait une simulation locale (utile pour le dev sans backend).

### Lancer avec Node / npm (optionnel)

Si vous préférez lancer un petit serveur via npm :

1. Assurez-vous d'avoir Node.js et npm installés.
2. Exécutez dans le dossier du projet :

```powershell
# lance un serveur rapide via npx (pas d'installation globale nécessaire)
npm run dev
```

Le script `dev` utilise `npx live-server` et ouvrira automatiquement `index.html` sur le port 5173.

Si vous préférez installer la dépendance localement et l'utiliser ensuite :

```powershell
npm install --save-dev live-server
npm run dev
```

Ou utilisez le serveur HTTP simple :

```powershell
npm run serve
```

Remarque : si `npm run dev` échoue parce que `package.json` est manquant, j'ai ajouté un `package.json` minimal au dépôt. Si vous voulez que j'installe aussi les dépendances pour vous (ex: `live-server`), dites-moi et je vous écrirai la commande exacte à exécuter ou je peux l'exécuter si vous me donnez l'autorisation d'exécuter des commandes dans votre environnement.

---

## Analytics

- Le code JS contient un helper :

```js
function sendAnalyticsEvent(name, params) { ... }
```

- Si vous avez GA4 / gtag, ajoutez le snippet gtag dans le `<head>` de vos pages. Le helper détecte `window.gtag` puis enverra `gtag('event', ...)`. Sinon il pousse dans `window.dataLayer` (si présent).
- Exemple minimal pour GA4 (placer dans `<head>` avant le chargement du JS) :

```html
<!-- Global site tag (gtag.js) - Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);} 
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

Remplacez `G-XXXXXXXXXX` par votre Measurement ID.

---

## Accessibilité et test clavier

Points implémentés :
- Menu mobile : bouton toggle avec `aria-expanded` et `aria-controls`.
- Focus-trap : lorsque le menu mobile est ouvert, le Tab est piégé à l'intérieur (implémenté dans `js/main.js`).
- Messages dynamiques : le message de confirmation dans `trial.html` est visible et géré par JS. (Suggestion : ajouter `role="status" aria-live="polite"` si vous voulez lecture automatique par les lecteurs d'écran.)

Je peux ajouter `aria-live` automatiquement si vous le souhaitez (commande simple).

---

## Checklist rapide (à valider avant livraison)

- [ ] Tester le menu mobile : ouvrir/fermer, Tab doit rester dans le menu tant qu'il est ouvert, Escape ferme le menu.
- [ ] Tester le formulaire : avec Formspree réel (remplacer action) et en local (fallback simulateur).
- [ ] Vérifier les CTAs : cliquer sur un CTA devrait afficher un log console et pousser vers `dataLayer` si présent.
- [ ] Tester back-to-top : défiler > 300px puis cliquer sur le bouton pour revenir en haut.
- [ ] Tester reveal & countup : scroller pour déclencher les animations.

---

## Dépannage / problèmes courants

- Si le formulaire n'envoie pas : vérifiez `action` dans `trial.html` et l'ID Formspree. Ouvrez la console réseau pour voir la réponse.
- Si `fetch` vers Formspree retourne `400` : Formspree renvoie souvent un JSON avec `errors` — vérifiez le JSON pour plus d'infos.
- Si le menu mobile ne piège pas le focus : vérifiez que le script `js/main.js` est bien chargé (`<script src="js/main.js" defer></script>` en bas des pages).

---

## Suggestions d'améliorations futures (priorisées)

1. Intégration réelle analytics (GA4 + évènements conversion) — important pour les funnels.
2. Intégration d'un backend léger (API) pour sauvegarder les essais et envoyer emails transactionnels (SendGrid/Mailgun) plutôt que Formspree si vous voulez plus de contrôle.
3. Build Tailwind : remplacer CDN par un build Tailwind (purge CSS) pour réduire la taille finale.
4. Tests automatisés (playwright simple) pour les flux critiques (formulaire, menu mobile).

---

## Contact

Si vous voulez que je pousse d'autres améliorations (intégration Formspree réelle, analytics, ou build Tailwind), dites-moi ce que vous préférez : je peux l'implémenter et exécuter des tests rapides.

Bon dev !
