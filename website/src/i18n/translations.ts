export type Locale = 'en' | 'fr';

export const translations = {
  en: {
    // Nav
    nav: {
      modules: 'Modules',
      integration: 'Integration',
      documentation: 'Documentation',
      github: 'GitHub',
      toggleTheme: 'Toggle theme',
      toggleMenu: 'Toggle menu',
    },
    // Hero
    hero: {
      titleLine1: 'University APIs.',
      titleLine2: 'One CLI.',
      titleLine1Mobile: 'University APIs,',
      titleLine2Mobile: 'distilled.',
      description1: 'is a modular toolkit for French universities.',
      description2: 'Built in',
      description3: ', it turns ScoDoc grades and Moodle',
      description4: 'courses into normalized JSON.',
      readDocs: 'Read the docs',
      viewGithub: 'View on GitHub',
    },
    // Modules
    modules: {
      core: {
        name: 'hemo-core',
        description: 'Shared effects for every service: Http, Auth, Cache, Retry, and I18n.',
      },
      scodoc: {
        name: 'hemo-scodoc',
        description: 'Normalized teaching units (UE), grades, ranks, and absences from Scodoc_Notes.',
      },
      moodle: {
        name: 'hemo-moodle',
        description: 'A clean wrapper for courses, assignments, and files from legacy Moodle REST endpoints.',
      },
    },
    // Integration
    integration: {
      title1: 'One CLI, every',
      title2: 'language.',
      description: 'Call the hemo binary from any language. A single JSON contract for stdout and stderr, backed by JSON Schemas, means no extra SDKs.',
      exploreCli: 'Explore the CLI reference',
      copyCode: 'Copy code',
      copied: 'Copied!',
    },
    // Modularity
    modularity: {
      title1: 'Plug-and-play',
      title2: 'modularity.',
      description: 'Add a service in five steps. Keep hemo-core and the existing clients unchanged.',
      readGuide: 'Read the service guide',
      steps: [
        { num: '01', title: 'Create the package', desc: 'Register the service and depend on hemo-core.' },
        { num: '02', title: 'Define the types', desc: 'Model the data your app needs, not the upstream fields.' },
        { num: '03', title: 'Parse the response', desc: 'Convert raw payloads into normalized Blood types.' },
        { num: '04', title: 'Connect the client', desc: 'Reuse the shared HTTP, auth, cache, and retry effects.' },
        { num: '05', title: 'Wire up the CLI and test', desc: 'Add the command and verify it with offline fixtures.' },
      ],
      packages: {
        timetables: 'Timetables',
        payments: 'Campus payments',
      },
    },
    // Footer
    footer: {
      docs: 'Docs',
      contributing: 'CONTRIBUTING.md',
      github: 'GitHub',
      license: 'MIT License',
      builtIn: 'Built in Blood',
    },
    // Docs
    docs: {
      search: 'Search docs',
      searchPlaceholder: 'Search documentation...',
      searchHint: 'Type to search documentation',
      onThisPage: 'On this page',
      editOnGithub: 'Edit on GitHub',
      gettingStarted: 'Getting started',
      quickStart: 'Quick start',
      architecture: 'Architecture',
      apiGuides: 'API guides',
      reference: 'Reference',
      cliReference: 'CLI reference',
      jsonSchemas: 'JSON Schemas',
      contributing: 'Contributing',
      addService: 'Add a new service',
      breadcrumbHome: 'Getting started',
      breadcrumbCurrent: 'Quick start',
      articleTitle: 'Quick start',
      articleSummary: 'Run Hemo locally with sample data, then connect to a live university service.',
      prerequisites: 'Prerequisites',
      prerequisitesDesc: 'Install these tools before you start.',
      fetchDeps: 'Fetch dependencies',
      fetchDepsDesc: 'Clone the',
      fetchDepsDesc2: 'repository and run these commands from the project root to fetch packages and check your setup.',
      runDemo: 'Run the offline demo',
      runDemoDesc: 'Try ScoDoc, Moodle, and ENT together using local fixtures. The demo returns JSON without a network connection or a university account.',
      queryLive: 'Query a live service',
      queryLiveDesc1: "Use the Lille preset to request Moodle's public configuration. The",
      queryLiveDesc2: 'flag switches from fixtures to the university server.',
      next: 'Next',
      nextTitle: 'Architecture',
      copyCode: 'Copy code',
      copied: 'Copied!',
    },
  },
  fr: {
    // Nav
    nav: {
      modules: 'Modules',
      integration: 'Intégration',
      documentation: 'Documentation',
      github: 'GitHub',
      toggleTheme: 'Changer de thème',
      toggleMenu: 'Ouvrir le menu',
    },
    // Hero
    hero: {
      titleLine1: 'APIs universitaires.',
      titleLine2: 'Un seul CLI.',
      titleLine1Mobile: 'APIs universitaires,',
      titleLine2Mobile: 'épurées.',
      description1: 'est une boîte à outils modulaire pour les universités françaises.',
      description2: 'Conçu en',
      description3: ', il transforme les notes ScoDoc et les cours Moodle',
      description4: 'en JSON normalisé.',
      readDocs: 'Lire la doc',
      viewGithub: 'Voir sur GitHub',
    },
    // Modules
    modules: {
      core: {
        name: 'hemo-core',
        description: 'Effets partagés pour chaque service : Http, Auth, Cache, Retry et I18n.',
      },
      scodoc: {
        name: 'hemo-scodoc',
        description: 'Unités d\'enseignement (UE), notes, rangs et absences normalisés depuis Scodoc_Notes.',
      },
      moodle: {
        name: 'hemo-moodle',
        description: 'Un wrapper propre pour les cours, devoirs et fichiers des endpoints REST Moodle legacy.',
      },
    },
    // Integration
    integration: {
      title1: 'Un CLI, tous les',
      title2: 'langages.',
      description: 'Appelez le binaire hemo depuis n\'importe quel langage. Un contrat JSON unique pour stdout et stderr, adossé à des JSON Schemas, signifie zéro SDK supplémentaire.',
      exploreCli: 'Explorer la référence CLI',
      copyCode: 'Copier le code',
      copied: 'Copié !',
    },
    // Modularity
    modularity: {
      title1: 'Modularité',
      title2: 'plug-and-play.',
      description: 'Ajoutez un service en cinq étapes. Gardez hemo-core et les clients existants inchangés.',
      readGuide: 'Lire le guide des services',
      steps: [
        { num: '01', title: 'Créer le package', desc: 'Enregistrez le service et dépendez de hemo-core.' },
        { num: '02', title: 'Définir les types', desc: 'Modélisez les données dont votre app a besoin, pas les champs amont.' },
        { num: '03', title: 'Parser la réponse', desc: 'Convertissez les payloads bruts en types Blood normalisés.' },
        { num: '04', title: 'Connecter le client', desc: 'Réutilisez les effets HTTP, auth, cache et retry partagés.' },
        { num: '05', title: 'Brancher le CLI et tester', desc: 'Ajoutez la commande et vérifiez-la avec des fixtures hors-ligne.' },
      ],
      packages: {
        timetables: 'Emplois du temps',
        payments: 'Paiements campus',
      },
    },
    // Footer
    footer: {
      docs: 'Docs',
      contributing: 'CONTRIBUTING.md',
      github: 'GitHub',
      license: 'Licence MIT',
      builtIn: 'Conçu en Blood',
    },
    // Docs
    docs: {
      search: 'Rechercher',
      searchPlaceholder: 'Rechercher dans la documentation...',
      searchHint: 'Tapez pour rechercher dans la documentation',
      onThisPage: 'Sur cette page',
      editOnGithub: 'Modifier sur GitHub',
      gettingStarted: 'Pour commencer',
      quickStart: 'Démarrage rapide',
      architecture: 'Architecture',
      apiGuides: 'Guides API',
      reference: 'Référence',
      cliReference: 'Référence CLI',
      jsonSchemas: 'Schémas JSON',
      contributing: 'Contribuer',
      addService: 'Ajouter un service',
      breadcrumbHome: 'Pour commencer',
      breadcrumbCurrent: 'Démarrage rapide',
      articleTitle: 'Démarrage rapide',
      articleSummary: 'Lancez Hemo localement avec des données d\'exemple, puis connectez-vous à un service universitaire en direct.',
      prerequisites: 'Prérequis',
      prerequisitesDesc: 'Installez ces outils avant de commencer.',
      fetchDeps: 'Récupérer les dépendances',
      fetchDepsDesc: 'Clonez le',
      fetchDepsDesc2: 'dépôt et exécutez ces commandes depuis la racine du projet pour récupérer les packages et vérifier votre configuration.',
      runDemo: 'Lancer la démo hors-ligne',
      runDemoDesc: 'Essayez ScoDoc, Moodle et ENT ensemble avec des fixtures locales. La démo retourne du JSON sans connexion réseau ni compte universitaire.',
      queryLive: 'Interroger un service en direct',
      queryLiveDesc1: 'Utilisez le preset Lille pour demander la configuration publique de Moodle. Le flag',
      queryLiveDesc2: 'bascule des fixtures vers le serveur de l\'université.',
      next: 'Suivant',
      nextTitle: 'Architecture',
      copyCode: 'Copier le code',
      copied: 'Copié !',
    },
  },
} as const;

export type TranslationKeys = typeof translations.en;
