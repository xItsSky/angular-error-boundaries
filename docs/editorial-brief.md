# Angular Router Error Boundaries — Article & demo

Document de travail — Quentin Emo. Article final en anglais, destiné à DEV Community, avec dépôt GitHub et partage LinkedIn.

## 1. Objectif éditorial

**Titre proposé : Angular 22.3: Building More Resilient Applications with Router Error Boundaries**

Public : développeurs Angular intermédiaires à avancés. Durée : 5–8 minutes (environ 1 000–1 250 mots hors code). Présenter une nouveauté concrète, ses limites et sa valeur architecturale sans paraphraser la documentation. Tags : `angular`, `typescript`, `webdev`, `architecture`.

## 2. Résumé technique

Les Router Error Boundaries, en Developer Preview depuis Angular 22.3, permettent de remplacer une vue routée défaillante par un composant de secours au niveau du `RouterOutlet`. Le layout parent et les outlets frères peuvent rester utilisables. Il ne s'agit ni d'un mécanisme universel de capture des exceptions, ni d'un système automatique de retry.

| API | Rôle |
|---|---|
| `withErrorBoundaries()` | Active les boundaries du Router |
| `Route.errorComponent` | Fallback spécifique à une route |
| `defaultErrorComponent` | Fallback par défaut |
| `onError(error, details?)` | Callback de reporting, dans le contexte d'injection racine |
| Input `error` | Exception transmise au fallback |
| `withComponentInputBinding()` | Permet aussi de transmettre les paramètres et données de route au fallback |
| `withNavigationErrorHandler()` | Gestion des erreurs de navigation, distincte du rendu |

Le fallback spécifique est prioritaire sur le fallback global. Le composant de secours doit être chargé avec la configuration de route, contrairement à un composant routé pouvant utiliser `loadComponent`. Une erreur du fallback lui-même ne doit pas provoquer une boucle infinie : vérifier sa propagation vers une boundary englobante ou le gestionnaire global.

### Angle architectural

Isoler une défaillance au périmètre pertinent : section de template (`@boundary` / `@error`), vue routée, navigation ou application. Ces périmètres ne constituent pas une chaîne universelle de propagation. Une erreur métier attendue (validation, absence de données, etc.) mérite généralement un état explicite plutôt qu'une exception. Préserver l'interface ne doit pas rendre les erreurs invisibles au monitoring.

## 3. Plan de l'article (anglais)

| Section | Contenu | Illustration |
|---|---|---|
| 1. When a routed component fails | Problème concret, limites d'un reporting seul | Capture avant |
| 2. Introducing Router Error Boundaries | Principe, périmètre, Developer Preview | Schéma outlet/fallback |
| 3. Implementing a route-level error boundary | Activation, route, fallback, input error | Snippets et capture après |
| 4. Global fallbacks and centralized error reporting | Fallback global, priorité locale, callback | Configuration et log |
| 5. What Router Error Boundaries don't catch | Erreur de rendu vs erreur de navigation | Resolver défaillant et handler |
| 6. Architectural considerations and final thoughts | Compromis, erreurs attendues, observabilité, statut preview | Conclusion et lien GitHub |

Ne pas développer tous les cas limites dans ce premier article : garder les routes imbriquées, la récupération avancée et la résilience globale pour un article ultérieur.

## 4. Projet de démonstration

Nom proposé : `angular-router-error-boundaries-demo`.

Angular CLI, standalone, Signals, SCSS, Vitest et Playwright. Aucun backend, aucune dépendance UI nécessaire, pas de Nx pour cette démonstration. Version cible proposée : 22.3.4, à confirmer sur npm et dans les releases avant installation. Verrouiller les versions et committer le lockfile.

```bash
npm view @angular/core@22.3.4 version
npm view @angular/router@22.3.4 version
npm view @angular/cli@22.3.4 version
# Si les trois versions existent et sont compatibles :
npx @angular/cli@22.3.4 new angular-router-error-boundaries-demo --routing --style=scss --ssr=false --package-manager=npm
cd angular-router-error-boundaries-demo
npx ng version
npm start
```

Vérifier les versions réellement installées : le générateur peut utiliser des plages semver. Vérifier également la compatibilité Node/TypeScript. Si nécessaire, sélectionner un patch disponible commun et documenter ce choix.

### Mini-dashboard Commerce Admin

Header et sidebar permanents, outlet central, navigation accessible. Pas de données réelles : erreurs déterministes.

| Route | Scénario |
|---|---|
| `/dashboard` | Page saine, retour après erreur |
| `/products` | Erreur de rendu et fallback spécifique |
| `/settings` | Erreur de rendu et fallback global |
| `/reports` | Resolver qui échoue avant activation |

```text
src/app/
├── app.ts
├── app.config.ts
├── app.routes.ts
├── core/error-reporting/error-reporting.service.ts
├── layout/app-shell/
├── features/
│   ├── dashboard/
│   ├── products/products.ts
│   ├── products/product-error-fallback.ts
│   ├── settings/
│   └── reports/reports.resolver.ts
└── shared/error-fallback/global-error-fallback.ts
e2e/router-error-boundaries.spec.ts
```

### Snippets de départ (à compiler et tester)

```typescript
// products.ts
import { Component, computed } from '@angular/core';

@Component({
  template: `<h1>Products</h1><p>{{ productCount() }} products</p>`,
})
export class Products {
  readonly productCount = computed<number>(() => {
    throw new Error('Unexpected product data');
  });
}
```

```typescript
// product-error-fallback.ts
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <h2>Unable to display products</h2>
    <p>An unexpected error occurred.</p>
    <a routerLink="/dashboard">Back to dashboard</a>
  `,
})
export class ProductErrorFallback {
  readonly error = input<Error>();
}
```

Ne pas afficher les détails techniques de l'exception à l'utilisateur. Prévoir un fallback global similaire avec un message générique.

```typescript
// reports.resolver.ts
import { ResolveFn } from '@angular/router';

export const reportsResolver: ResolveFn<unknown> = () => {
  throw new Error('Unable to resolve reports');
};
```

```typescript
// app.routes.ts — imports locaux à compléter
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: Dashboard },
  { path: 'products', component: Products, errorComponent: ProductErrorFallback },
  { path: 'settings', component: Settings },
  { path: 'reports', component: Reports, resolve: { reports: reportsResolver } },
];
```

```typescript
// app.config.ts — imports locaux à compléter
import { ApplicationConfig, inject } from '@angular/core';
import { provideRouter, withErrorBoundaries, withNavigationErrorHandler } from '@angular/router';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withErrorBoundaries({
        defaultErrorComponent: GlobalErrorFallback,
        onError: (error, details) => {
          inject(ErrorReportingService).report('view', error, details);
        },
      }),
      withNavigationErrorHandler(event => {
        inject(ErrorReportingService).report('navigation', event.error);
      }),
    ),
  ],
};
```

```typescript
// error-reporting.service.ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ErrorReportingService {
  report(scope: 'view' | 'navigation', error: unknown, details?: unknown): void {
    console.error(`[${scope}]`, error, details);
  }
}
```

Le reporting console est uniquement une démonstration ; en production, prévoir redaction des données sensibles, déduplication et intégration au monitoring. Pour le scénario avant/après, retirer puis réintroduire `withErrorBoundaries()` dans deux commits ou configurations distinctes. Ne pas simuler un crash complet si le comportement réel sans boundary est différent.

## 5. Validation technique

Les cases suivantes représentent des tests à effectuer, pas des résultats acquis.

- [ ] Confirmer version, statut et signatures dans le tag Angular utilisé.
- [ ] Reproduire et documenter le comportement sans boundary.
- [ ] Fallback spécifique affiché après erreur de rendu.
- [ ] Fallback global affiché en absence de fallback local.
- [ ] Priorité du fallback spécifique.
- [ ] Header et sidebar restent interactifs ; retour vers dashboard possible.
- [ ] Input `error` reçoit l'exception attendue.
- [ ] Callback `onError` appelé ; observer le nombre d'appels et les détails.
- [ ] Resolver défaillant : observer navigation, URL, vue précédente et handler.
- [ ] Guard défaillant : distinguer exception et refus normal de navigation.
- [ ] Erreurs de constructeur, injection, lifecycle et template : vérifier séparément.
- [ ] Comportement sans fallback configuré et erreur dans le fallback.
- [ ] Routes imbriquées et outlets frères.
- [ ] Erreur de resource() propagée au rendu ; distinguer l'état d'erreur géré explicitement.
- [ ] Comportement de canDeactivate et RedirectCommand si explorés.
- [ ] Vérifier compilation, tests et reproductibilité depuis un clone propre.

Tests unitaires/intégration : `RouterTestingHarness` lorsque pertinent, spies sur le service de reporting. E2E : vérifier le DOM réel, la navigation et l'interactivité du shell. Installer/configurer Playwright si absent du workspace. Ne pas masquer globalement les erreurs du navigateur pour faire passer les tests.

## 6. Sources de référence

### Documentation officielle (API et comportement)

- [Guide — Error boundaries in routing](https://next.angular.dev/guide/routing/error-boundaries)
- [API — withErrorBoundaries](https://next.angular.dev/api/router/withErrorBoundaries)
- [API — ErrorBoundaryOptions](https://next.angular.dev/api/router/ErrorBoundaryOptions)
- [API — Route](https://next.angular.dev/api/router/Route)
- [API — withNavigationErrorHandler](https://angular.dev/api/router/withNavigationErrorHandler)
- [API — withComponentInputBinding](https://angular.dev/api/router/withComponentInputBinding)
- [Guide — Template error boundaries](https://angular.dev/guide/templates/error-boundaries)
- [Guide — Testing routing and navigation](https://angular.dev/guide/routing/testing)
- [Angular version compatibility](https://angular.dev/reference/versions)

### Code source et historique

- [provide_router.ts](https://github.com/angular/angular/blob/main/packages/router/src/provide_router.ts) — options et providers
- [models.ts](https://github.com/angular/angular/blob/main/packages/router/src/models.ts) — contrat de Route
- [Router source tree](https://github.com/angular/angular/tree/main/packages/router) — implémentation et tests
- [Angular releases](https://github.com/angular/angular/releases) — version et correctifs
- [Changelog](https://github.com/angular/angular/blob/main/CHANGELOG.md)
- [Issue #72027 — RedirectCommand réutilisé](https://github.com/angular/angular/issues/72027) — piste de cas limite, vérifier son statut et sa pertinence pour le patch choisi avant citation.

Les guides de routing, les deux API principales et les fichiers provide_router.ts / models.ts ont été retrouvés lors de la vérification du 21 décembre 2026. Les autres liens sont des pistes de référence à contrôler. La branche main et next.angular.dev évoluent : pour la publication, préférer des permaliens vers le tag ou le commit réellement testé. Ne pas présenter une proposition GitHub comme une fonctionnalité livrée.

## 7. Production et publication

- [ ] Initialiser le dépôt et documenter les commandes de démarrage.
- [ ] Implémenter les quatre routes et le shell.
- [ ] Créer les fallbacks et le reporting.
- [ ] Exécuter les tests et conserver les résultats.
- [ ] Capturer la page saine, l'erreur sans boundary, le fallback local et le fallback global.
- [ ] Préparer un schéma navigation vs rendu.
- [ ] Rédiger l'article en anglais, avec des snippets issus du dépôt testé.
- [ ] Revue technique : chaque affirmation sourcée ou démontrée.
- [ ] Revue éditoriale : anglais clair, concision, distinction faits/opinions.
- [ ] Publier sur DEV Community, puis partager sur LinkedIn avec le lien GitHub.

### Sujets à conserver pour la suite

- Designing a resilient Angular routing architecture.
- Reactive architecture with Signals: boundaries between components, services and state.

## 8. État actuel

Cadrage et exemples préparés. API principale et statut Developer Preview confirmés par les sources consultées. Aucun projet Angular n'a encore été généré, compilé ou exécuté dans le cadre de ce README. La disponibilité du patch 22.3.4, les correctifs associés et les comportements détaillés restent à valider avant publication. Les choix de dashboard, stack de tests et structure sont des propositions, modifiables ensemble.
