export type Locale = 'fr' | 'en';

export interface BenefitTile {
  icon: 'credit-card' | 'shield-check' | 'users' | 'chef-hat' | 'clock' | 'lock' | 'star' | 'trending-up' | 'sparkles' | 'award' | 'qr-code' | 'heart';
  title: string;
  subtitle: string;
}

export interface ShowcaseStep {
  id: string;
  num: string;
  pillLabel: string;
  kicker: string;
  accent?: 'primary' | 'gold';
  headline: string;
  image: string;
  imageAlt: string;
  darkFrame?: boolean;
  tiles: BenefitTile[];
}

export interface VideoChapter {
  num: string;
  timeSec: number;
  timeLabel: string;
  thumb: string;
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface LandingCopy {
  locale: Locale;
  seo: {
    title: string;
    description: string;
  };
  nav: {
    howItWorks: string;
    benefits: string;
    faq: string;
    login: string;
    tryDemo: string;
    requestDemo: string;
  };
  hero: {
    eyebrow: string;
    titleBefore: string;
    titleEmphasis: string;
    titleAfter: string;
    subtitleBefore: string;
    subtitleHighlight1: string;
    subtitleMiddle: string;
    subtitleHighlight2: string;
    subtitleAfter: string;
    ctaPrimary: string;
    ctaSecondary: string;
    proofs: {
      icon: 'credit-card' | 'shield-check' | 'users';
      label: string;
      detail: string;
    }[];
  };
  video: {
    eyebrow: string;
    title: string;
    enFallbackNote?: string;
    videoSrc: string;
    posterSrc: string;
    chapters: VideoChapter[];
    ctaDemo: string;
  };
  showcase: {
    eyebrow: string;
    title: string;
    subtitle: string;
    loopReturn: string;
    steps: ShowcaseStep[];
  };
  faq: {
    eyebrow: string;
    title: string;
    items: FaqItem[];
  };
  ctaBanner: {
    title: string;
    subtitle: string;
    primaryBtn: string;
    secondaryBtn: string;
  };
  footer: {
    copyright: string;
    demoLink: string;
    loginLink: string;
  };
  modal: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    typeLabel: string;
    types: string[];
    submitBtn: string;
    directLink: string;
    closeBtn: string;
  };
  demo: {
    banner: string;
    backHome: string;
    installCta: string;
    restaurantName: string;
    tableLabel: string;
    tabs: {
      order: string;
      wheel: string;
      loyalty: string;
    };
    orderStep: {
      title: string;
      subtitle: string;
      addBtn: string;
      cartTitle: string;
      emptyCart: string;
      payAndSendBtn: string;
      paidBadge: string;
      kdsTitle: string;
      kdsWaiting: string;
      kdsReceived: string;
      nextStepBtn: string;
      currency: string;
      items: { id: string; name: string; desc: string; price: number; tag?: string }[];
    };
    wheelStep: {
      title: string;
      subtitle: string;
      spinBtn: string;
      spinningBtn: string;
      wonPrefix: string;
      couponLabel: string;
      googleNote: string;
      googleBtn: string;
      googleDone: string;
      nextStepBtn: string;
      prizes: string[];
    };
    loyaltyStep: {
      title: string;
      subtitle: string;
      memberBadge: string;
      stampsLabel: string;
      simulateStampBtn: string;
      rewardUnlocked: string;
      resetBtn: string;
      benefitNote: string;
    };
  };
}

export const WHATSAPP_SALES_NUMBER = '33767803233';

export function buildWhatsAppDemoMessage(
  locale: Locale,
  name: string,
  city: string,
  type: string
): string {
  if (locale === 'en') {
    return name
      ? `Hello Smart Review team, I manage ${name}${city ? ` in ${city}` : ''} (${type}) and would like to request a demo.`
      : `Hello Smart Review team, I would like to request a demo for my venue.`;
  }
  return name
    ? `Bonjour l'équipe Smart Review, je gère ${name}${city ? ` à ${city}` : ''} (${type}) et je souhaite demander une démo.`
    : `Bonjour l'équipe Smart Review, je souhaite demander une démo pour mon établissement.`;
}

export const LANDING_COPY: Record<Locale, LandingCopy> = {
  fr: {
    locale: 'fr',
    seo: {
      title: 'Smart Review — Commandes à table, Avis Google & Fidélité Restaurant',
      description:
        'Plus de commandes, plus d’avis Google et plus d’habitués. Paiement validé à table avant envoi en cuisine, zéro attente en sous-effectif et carte de fidélité sur téléphone.',
    },
    nav: {
      howItWorks: 'En 47 secondes',
      benefits: 'Avantages',
      faq: 'FAQ',
      login: 'Connexion',
      tryDemo: 'Tester la démo',
      requestDemo: 'Demander une démo',
    },
    hero: {
      eyebrow: 'OS DE TABLE POUR LA RESTAURATION',
      titleBefore: 'Plus de commandes, plus d’',
      titleEmphasis: 'avis Google',
      titleAfter: ', plus d’habitués.',
      subtitleBefore:
        'Vos clients commandent et paient à table en 30 secondes — même en plein rush ou en sous-effectif. Le ticket part en cuisine une fois réglé, puis la roue transforme chaque table en ',
      subtitleHighlight1: 'avis Google',
      subtitleMiddle: ' et en ',
      subtitleHighlight2: 'client fidèle',
      subtitleAfter: '.',
      ctaPrimary: 'Demander une démo',
      ctaSecondary: 'Tester la démo interactive',
      proofs: [
        {
          icon: 'credit-card',
          label: 'Paiement validé à table → Cuisine',
          detail: 'Mieux qu’une borne : zéro file debout, tout le monde est assis sans stress',
        },
        {
          icon: 'shield-check',
          label: 'Zéro erreur de commande',
          detail: 'Validée par le client + suivi en direct après paiement',
        },
        {
          icon: 'users',
          label: 'Zéro attente en sous-effectif',
          detail: 'Idéal en rush et période touristique',
        },
      ],
    },
    video: {
      eyebrow: 'EN 47 SECONDES',
      title: 'Ce que vit votre client à table, du premier scan jusqu’à sa prochaine visite.',
      videoSrc: '/videos/smart-review-fr.mp4',
      posterSrc: '/images/showcase/video-poster.jpg',
      chapters: [
        {
          num: '01',
          timeSec: 4,
          timeLabel: '0:04',
          thumb: '/images/showcase/thumb-01.jpg',
          title: 'Il scanne, commande et paie à table',
          description: 'Dès le paiement en ligne validé, le ticket arrive en cuisine avec son numéro de table.',
        },
        {
          num: '02',
          timeSec: 20,
          timeLabel: '0:20',
          thumb: '/images/showcase/thumb-02.jpg',
          title: 'Service fluide, roue ludique & avis Google',
          description: 'Moins d’attente = moins d’avis négatifs. Pendant le repas, il gagne un cadeau et partage son avis.',
        },
        {
          num: '03',
          timeSec: 35,
          timeLabel: '0:35',
          thumb: '/images/showcase/thumb-03.jpg',
          title: 'Sa carte de fidélité reste dans son téléphone',
          description: 'Un tampon à chaque passage, un cadeau au 10e : il revient et recommande votre établissement.',
        },
      ],
      ctaDemo: 'Essayer ces 3 étapes dans la démo',
    },
    showcase: {
      eyebrow: 'PARCOURS COMPLET',
      title: 'De la commande au client fidèle : tout se passe sur un seul QR code.',
      subtitle:
        'Un système pensé pour la réalité du terrain : absorber les coups de feu sans recruter, supprimer les erreurs de salle et faire grimper votre note Google.',
      loopReturn: 'Le client revient',
      steps: [
        {
          id: 'step-1',
          num: '01',
          pillLabel: 'Commande & Paiement',
          kicker: 'COMMANDE & PAIEMENT À TABLE',
          accent: 'primary',
          headline: 'Paiement validé à table = commande envoyée en cuisine.',
          image: '/images/showcase/01-menu-fr.jpg',
          imageAlt: 'Menu illustré et commande à table Smart Review',
          tiles: [
            {
              icon: 'credit-card',
              title: 'Payé à table, mieux qu’une borne',
              subtitle: 'Pas de file d’attente debout : chacun commande assis sans stress, envoi en cuisine dès paiement validé',
            },
            {
              icon: 'clock',
              title: 'Suivi en direct après paiement',
              subtitle: 'Le client suit l’avancement de sa commande sur son téléphone (Reçue → En cuisine → Prête → Servie)',
            },
            {
              icon: 'shield-check',
              title: 'Zéro erreur & zéro attente en rush',
              subtitle: 'Le client valide lui-même ses plats en FR / EN / AR — idéal en sous-effectif et période touristique',
            },
          ],
        },
        {
          id: 'step-2',
          num: '02',
          pillLabel: 'Écran Cuisine (KDS)',
          kicker: 'ÉCRAN CUISINE (KDS)',
          accent: 'primary',
          headline: 'Seules les commandes payées tombent en cuisine.',
          image: '/images/showcase/02-kds.jpg',
          imageAlt: 'Écran cuisine temps réel Smart Review',
          darkFrame: true,
          tiles: [
            {
              icon: 'chef-hat',
              title: 'Tickets par n° de table',
              subtitle: 'Suivi clair : Payée → En cuisine → Prête à servir',
            },
            {
              icon: 'clock',
              title: 'Moins d’avis négatifs',
              subtitle: 'Fini les délais oubliés en plein coup de feu',
            },
            {
              icon: 'lock',
              title: 'Accès PIN & CA en direct',
              subtitle: 'Fonctionne sur une simple tablette, sans changer de caisse',
            },
          ],
        },
        {
          id: 'step-3',
          num: '03',
          pillLabel: 'Roue & Avis Google',
          kicker: 'ROUE & AVIS GOOGLE',
          accent: 'gold',
          headline: 'Moins d’avis négatifs, beaucoup plus d’avis positifs.',
          image: '/images/showcase/03-wheel.jpg',
          imageAlt: 'Roue de la fortune et avis Google Smart Review',
          tiles: [
            {
              icon: 'star',
              title: 'Déclenché au bon moment',
              subtitle: 'Sans gêne pour le serveur : le client joue depuis sa table',
            },
            {
              icon: 'trending-up',
              title: 'Visibilité Google Maps',
              subtitle: 'Fait monter votre volume d’avis authentiques chaque semaine',
            },
            {
              icon: 'sparkles',
              title: '100 % conforme Google',
              subtitle: 'Récompense la participation sans jamais forcer une note',
            },
          ],
        },
        {
          id: 'step-4',
          num: '04',
          pillLabel: 'Carte Fidélité VIP',
          kicker: 'CARTE FIDÉLITÉ VIP',
          accent: 'primary',
          headline: 'Votre carte reste dans son téléphone — il revient.',
          image: '/images/showcase/04-loyalty.jpg',
          imageAlt: 'Carte de fidélité digitale VIP Smart Review',
          darkFrame: true,
          tiles: [
            {
              icon: 'qr-code',
              title: 'Scan rapide en caisse',
              subtitle: 'Tampons 1D/2D ajoutés en 2 secondes, zéro carte perdue',
            },
            {
              icon: 'award',
              title: 'Base client 100 % à vous',
              subtitle: 'Constituez votre fichier VIP sans intermédiaire ni commission',
            },
            {
              icon: 'heart',
              title: 'Retour & bouche-à-oreille',
              subtitle: 'Cadeau automatique au 10e passage + option ludique Eat & Fit',
            },
          ],
        },
      ],
    },
    faq: {
      eyebrow: 'QUESTIONS FRÉQUENTES',
      title: 'Pensé pour être simple à déployer en salle.',
      items: [
        {
          question: 'Est-ce conforme aux règles de Google sur les avis ?',
          answer:
            'Oui. Smart Review récompense la participation ludique et encourage chaque client à partager son avis authentique, sans jamais conditionner le cadeau à une note précise.',
        },
        {
          question: 'La commande part-elle vraiment en cuisine seulement après paiement ?',
          answer:
            'Oui. En mode paiement à table (Apple Pay ou carte), le ticket n’est transmis à l’écran cuisine qu’une fois le règlement confirmé — zéro impayé et zéro erreur de prise de commande.',
        },
        {
          question: 'Faut-il acheter du matériel ou remplacer notre caisse ?',
          answer:
            'Non. Smart Review fonctionne sur n’importe quelle tablette ou ordinateur pour la cuisine et le manager, sans toucher à votre caisse actuelle.',
        },
        {
          question: 'Combien de temps prend la mise en service ?',
          answer:
            '48 heures après réception de votre carte et de votre lien Google. Nous configurons votre menu, vos récompenses et vos QR codes par table prêts à imprimer.',
        },
        {
          question: 'Comment fonctionne l’essai pilote de 30 jours ?',
          answer:
            'Nous équipons votre établissement clé en main et suivons ensemble vos commandes à table, vos avis Google et vos nouveaux membres fidélité pendant 30 jours.',
        },
      ],
    },
    ctaBanner: {
      title: 'Testez Smart Review dans votre établissement pendant 30 jours.',
      subtitle: 'Mise en place clé en main en 48 h. Échange direct avec notre équipe sur WhatsApp — sans engagement.',
      primaryBtn: 'Demander mon pilote WhatsApp',
      secondaryBtn: 'Tester la démo interactive',
    },
    footer: {
      copyright: '© 2027 Smart Review. Tous droits réservés.',
      demoLink: 'Démo interactive',
      loginLink: 'Espace Manager',
    },
    modal: {
      title: 'Demander une démo',
      subtitle: 'Renseignez votre établissement : votre message WhatsApp sera pré-rempli automatiquement (réponse directe, zéro spam).',
      nameLabel: 'Nom de l’établissement',
      namePlaceholder: 'Ex : Brasserie Solène',
      cityLabel: 'Ville',
      cityPlaceholder: 'Ex : Paris, Lyon, Nice',
      typeLabel: 'Type d’établissement',
      types: ['Restaurant / Brasserie', 'Café / Coffee Shop', 'Fast-casual / Burger', 'Groupe multi-sites'],
      submitBtn: 'Ouvrir WhatsApp',
      directLink: 'Ou écrire directement sans remplir',
      closeBtn: 'Fermer',
    },
    demo: {
      banner: 'Mode démonstration interactif — aucune donnée réelle n’est enregistrée.',
      backHome: 'Retour à l’accueil',
      installCta: 'Installer dans mon restaurant',
      restaurantName: 'Maison Solène — Café & Bistro',
      tableLabel: 'Table 07',
      tabs: {
        order: '1. Commande & Paiement',
        wheel: '2. Roue & Avis Google',
        loyalty: '3. Carte Fidélité VIP',
      },
      orderStep: {
        title: 'Menu & Paiement à table',
        subtitle: 'Ajoutez un plat puis validez le paiement simulé pour voir le ticket tomber instantanément en cuisine.',
        addBtn: 'Ajouter',
        cartTitle: 'Votre table (Table 07)',
        emptyCart: 'Sélectionnez au moins un plat pour simuler la commande.',
        payAndSendBtn: 'Payer en ligne & envoyer en cuisine',
        paidBadge: 'Paiement validé · Ticket envoyé en cuisine',
        kdsTitle: 'Aperçu Écran Cuisine (KDS)',
        kdsWaiting: 'En attente d’une commande payée sur la Table 07…',
        kdsReceived: 'NOUVELLE COMMANDE PAYÉE · TABLE 07',
        nextStepBtn: 'Étape suivante : Roue & Avis Google',
        currency: '€',
        items: [
          { id: 'burger', name: 'Burger Maison Charolais', desc: 'Cheddar affiné, oignons confits, frites fraîches', price: 15.5, tag: 'Best-seller' },
          { id: 'bowl', name: 'Saumon Grillé & Légumes Rôtis', desc: 'Sauce citron aneth, riz basmati parfumé', price: 17.0 },
          { id: 'latte', name: 'Spanish Latte Glacé', desc: 'Double espresso, lait velouté', price: 5.5 },
          { id: 'tiramisu', name: 'Tiramisu Maison', desc: 'Mascarpone léger, cacao pur', price: 7.0 },
        ],
      },
      wheelStep: {
        title: 'Roue des Récompenses & Avis Google',
        subtitle: 'Pendant le repas, le client tourne la roue pour débloquer une attention offerte puis partage son expérience.',
        spinBtn: 'Tourner la roue',
        spinningBtn: 'La roue tourne…',
        wonPrefix: 'Cadeau débloqué :',
        couponLabel: 'Code à présenter en caisse',
        googleNote: 'Partagez votre avis authentique sur Google pour finaliser votre participation :',
        googleBtn: 'Simuler la publication de l’avis Google',
        googleDone: 'Merci ! Votre avis est publié et votre récompense est prête.',
        nextStepBtn: 'Étape suivante : Carte Fidélité VIP',
        prizes: ['Café offert', 'Dessert offert', '-15 % prochaine visite', 'Boisson offerte', 'Cookie maison', 'Thé glacé offert'],
      },
      loyaltyStep: {
        title: 'Carte de Fidélité Digitale',
        subtitle: 'Le client garde sa carte sur son téléphone. Simulez des passages en caisse pour débloquer le cadeau.',
        memberBadge: 'MEMBRE VIP',
        stampsLabel: 'Tampons cumulés',
        simulateStampBtn: 'Simuler un passage en caisse (+1 tampon)',
        rewardUnlocked: '10/10 atteint ! Boisson ou dessert offert débloqué.',
        resetBtn: 'Réinitialiser la démo',
        benefitNote: 'Base client 100 % propriétaire — zéro carte papier perdue.',
      },
    },
  },
  en: {
    locale: 'en',
    seo: {
      title: 'Smart Review — Table Ordering, Google Reviews & Restaurant Loyalty',
      description:
        'More orders, more Google reviews, more regulars. Online table payment confirmed before kitchen dispatch, zero waiting when short-staffed, and mobile loyalty.',
    },
    nav: {
      howItWorks: 'In 47 seconds',
      benefits: 'Benefits',
      faq: 'FAQ',
      login: 'Login',
      tryDemo: 'Try Live Demo',
      requestDemo: 'Request a Demo',
    },
    hero: {
      eyebrow: 'TABLE-SIDE HOSPITALITY OS',
      titleBefore: 'More orders, more ',
      titleEmphasis: 'Google reviews',
      titleAfter: ', more regulars.',
      subtitleBefore:
        'Guests order and pay at the table in 30 seconds — even during peak rush or short-staffed shifts. Tickets hit the kitchen once paid, and the mid-meal wheel turns diners into ',
      subtitleHighlight1: 'Google reviews',
      subtitleMiddle: ' and ',
      subtitleHighlight2: 'loyal regulars',
      subtitleAfter: '.',
      ctaPrimary: 'Request a Demo',
      ctaSecondary: 'Try Interactive Demo',
      proofs: [
        {
          icon: 'credit-card',
          label: 'Paid at the table → Kitchen',
          detail: 'Better than kiosks: no standing queues, guests order seated stress-free',
        },
        {
          icon: 'shield-check',
          label: 'Zero order mistakes',
          detail: 'Confirmed by the guest + live order tracking after payment',
        },
        {
          icon: 'users',
          label: 'Zero wait when short-staffed',
          detail: 'Built for rush & tourist peaks',
        },
      ],
    },
    video: {
      eyebrow: 'IN 47 SECONDS',
      title: 'What your guest experiences at the table, from first scan to next visit.',
      enFallbackNote: 'Video currently in French — English voiceover version coming shortly.',
      videoSrc: '/videos/smart-review-fr.mp4',
      posterSrc: '/images/showcase/video-poster.jpg',
      chapters: [
        {
          num: '01',
          timeSec: 4,
          timeLabel: '0:04',
          thumb: '/images/showcase/thumb-01.jpg',
          title: 'Scan, order, and pay at the table',
          description: 'As soon as online payment clears, the ticket reaches the kitchen with the exact table number.',
        },
        {
          num: '02',
          timeSec: 20,
          timeLabel: '0:20',
          thumb: '/images/showcase/thumb-02.jpg',
          title: 'Smooth service, reward wheel & Google reviews',
          description: 'No waiting means fewer bad reviews. Mid-meal, guests unlock a treat and share their experience.',
        },
        {
          num: '03',
          timeSec: 35,
          timeLabel: '0:35',
          thumb: '/images/showcase/thumb-03.jpg',
          title: 'Digital loyalty card stays on their phone',
          description: 'One stamp per visit, reward on the 10th: one-time visitors turn into repeat regulars.',
        },
      ],
      ctaDemo: 'Try all 3 steps in the live sandbox',
    },
    showcase: {
      eyebrow: 'END-TO-END FLOW',
      title: 'From table order to loyal regular: everything happens on one QR code.',
      subtitle:
        'Built for real hospitality operations: handle peak rushes without extra staff, eliminate order mistakes, and grow your Google rating every week.',
      loopReturn: 'Guests return',
      steps: [
        {
          id: 'step-1',
          num: '01',
          pillLabel: 'Order & Pay',
          kicker: 'ORDER & PAY AT THE TABLE',
          accent: 'primary',
          headline: 'Online payment confirmed = order dispatched to the kitchen.',
          image: '/images/showcase/01-menu-en.jpg',
          imageAlt: 'Smart Review digital menu and table ordering',
          tiles: [
            {
              icon: 'credit-card',
              title: 'Paid at the table, better than a kiosk',
              subtitle: 'No standing in line before getting a seat: everyone orders seated stress-free, dispatched once paid',
            },
            {
              icon: 'clock',
              title: 'Live order tracking after payment',
              subtitle: 'Guests track every stage on their phone (Received → In Kitchen → Ready → Served)',
            },
            {
              icon: 'shield-check',
              title: 'Zero mistakes & zero rush wait',
              subtitle: 'Guests confirm their own dishes in EN / FR / AR — ideal for short-staffed shifts and tourist peaks',
            },
          ],
        },
        {
          id: 'step-2',
          num: '02',
          pillLabel: 'Kitchen Display (KDS)',
          kicker: 'KITCHEN DISPLAY (KDS)',
          accent: 'primary',
          headline: 'Only paid, confirmed tickets hit your kitchen screen.',
          image: '/images/showcase/02-kds.jpg',
          imageAlt: 'Smart Review live kitchen display screen',
          darkFrame: true,
          tiles: [
            {
              icon: 'chef-hat',
              title: 'Sorted by table number',
              subtitle: 'Clear flow: Paid → In Kitchen → Ready to Serve',
            },
            {
              icon: 'clock',
              title: 'Fewer negative reviews',
              subtitle: 'Eliminates forgotten tables during peak rush hours',
            },
            {
              icon: 'lock',
              title: 'PIN access & live revenue',
              subtitle: 'Runs on any existing tablet — no POS replacement required',
            },
          ],
        },
        {
          id: 'step-3',
          num: '03',
          pillLabel: 'Wheel & Google Reviews',
          kicker: 'SPIN WHEEL & GOOGLE REVIEWS',
          accent: 'gold',
          headline: 'Fewer negative reviews, far more positive Google reviews.',
          image: '/images/showcase/03-wheel.jpg',
          imageAlt: 'Smart Review reward wheel and Google review prompt',
          tiles: [
            {
              icon: 'star',
              title: 'Triggered at the right moment',
              subtitle: 'No awkward verbal asks: guests spin right at their table',
            },
            {
              icon: 'trending-up',
              title: 'Higher Google Maps rank',
              subtitle: 'Steady stream of fresh, authentic guest reviews every week',
            },
            {
              icon: 'sparkles',
              title: '100% Google-compliant',
              subtitle: 'Rewards participation without ever gating or forcing ratings',
            },
          ],
        },
        {
          id: 'step-4',
          num: '04',
          pillLabel: 'VIP Loyalty Card',
          kicker: 'VIP DIGITAL LOYALTY',
          accent: 'primary',
          headline: 'Your loyalty card stays on their phone — so they come back.',
          image: '/images/showcase/04-loyalty.jpg',
          imageAlt: 'Smart Review VIP digital loyalty card',
          darkFrame: true,
          tiles: [
            {
              icon: 'qr-code',
              title: '2-second cashier scan',
              subtitle: '1D/2D barcode stamping — no lost paper punch cards',
            },
            {
              icon: 'award',
              title: '100% owned guest list',
              subtitle: 'Build your own VIP database with zero third-party fees',
            },
            {
              icon: 'heart',
              title: 'Repeat visits & referrals',
              subtitle: 'Automatic 10th-visit reward + optional Eat & Fit delight hook',
            },
          ],
        },
      ],
    },
    faq: {
      eyebrow: 'FAQ',
      title: 'Designed to launch smoothly in your dining room.',
      items: [
        {
          question: 'Is this compliant with Google review policies?',
          answer:
            'Yes. Smart Review rewards playful participation and invites every diner to leave an honest review — rewards are never conditioned on a specific star rating.',
        },
        {
          question: 'Does the order only go to the kitchen after payment is confirmed?',
          answer:
            'Yes. When table payment is enabled (Apple Pay or card), the kitchen ticket is dispatched only once payment succeeds — zero walk-outs and zero misheard orders.',
        },
        {
          question: 'Do we need new hardware or a POS replacement?',
          answer:
            'No. Smart Review runs in any browser on your existing tablet or laptop for kitchen and manager views, alongside your current POS.',
        },
        {
          question: 'How fast can we go live?',
          answer:
            'Within 48 hours of receiving your menu and Google listing. We set up your catalog, reward rules, and print-ready table QR codes.',
        },
        {
          question: 'How does the 30-day pilot work?',
          answer:
            'We onboard your venue turnkey and track live table orders, Google reviews, and loyalty sign-ups together over 30 days.',
        },
      ],
    },
    ctaBanner: {
      title: 'Try Smart Review in your venue for 30 days.',
      subtitle: 'Turnkey 48-hour setup. Chat directly with our team on WhatsApp — no commitment.',
      primaryBtn: 'Request my WhatsApp pilot',
      secondaryBtn: 'Try Interactive Demo',
    },
    footer: {
      copyright: '© 2027 Smart Review. All rights reserved.',
      demoLink: 'Interactive Demo',
      loginLink: 'Manager Login',
    },
    modal: {
      title: 'Request a Demo',
      subtitle: 'Share your venue details to pre-fill your WhatsApp message automatically (direct reply, zero spam).',
      nameLabel: 'Venue / Restaurant Name',
      namePlaceholder: 'e.g. Solène Coffee & Bistro',
      cityLabel: 'City',
      cityPlaceholder: 'e.g. London, Paris, Dubai',
      typeLabel: 'Venue Type',
      types: ['Restaurant / Bistro', 'Café / Specialty Coffee', 'Fast-casual / Burger', 'Multi-site Group'],
      submitBtn: 'Open WhatsApp',
      directLink: 'Or message directly without filling this in',
      closeBtn: 'Close',
    },
    demo: {
      banner: 'Interactive demo sandbox — no real data is stored or sent.',
      backHome: 'Back to Home',
      installCta: 'Install in my venue',
      restaurantName: 'Solène Coffee & Bistro',
      tableLabel: 'Table 07',
      tabs: {
        order: '1. Order & Pay',
        wheel: '2. Wheel & Reviews',
        loyalty: '3. VIP Loyalty Card',
      },
      orderStep: {
        title: 'Table Menu & Online Payment',
        subtitle: 'Add items and confirm simulated payment to watch the paid ticket land in the kitchen instantly.',
        addBtn: 'Add',
        cartTitle: 'Your table (Table 07)',
        emptyCart: 'Add at least one item to simulate an order.',
        payAndSendBtn: 'Pay online & send to kitchen',
        paidBadge: 'Payment confirmed · Ticket sent to kitchen',
        kdsTitle: 'Live Kitchen Display (KDS) Preview',
        kdsWaiting: 'Waiting for a paid order from Table 07…',
        kdsReceived: 'NEW PAID ORDER · TABLE 07',
        nextStepBtn: 'Next step: Wheel & Google Reviews',
        currency: '€',
        items: [
          { id: 'burger', name: 'House Signature Burger', desc: 'Aged cheddar, caramelized onions, fresh fries', price: 15.5, tag: 'Best-seller' },
          { id: 'bowl', name: 'Grilled Salmon & Roasted Greens', desc: 'Lemon dill butter, fragrant basmati rice', price: 17.0 },
          { id: 'latte', name: 'Iced Spanish Latte', desc: 'Double espresso, silky condensed milk', price: 5.5 },
          { id: 'tiramisu', name: 'House Tiramisu', desc: 'Whipped mascarpone, dark cocoa', price: 7.0 },
        ],
      },
      wheelStep: {
        title: 'Reward Wheel & Google Review',
        subtitle: 'Mid-meal, guests spin the wheel to unlock a treat and share their authentic review in one tap.',
        spinBtn: 'Spin the wheel',
        spinningBtn: 'Spinning…',
        wonPrefix: 'Reward unlocked:',
        couponLabel: 'Show code at counter',
        googleNote: 'Share your honest review on Google to complete your participation:',
        googleBtn: 'Simulate Google review posted',
        googleDone: 'Thank you! Your review is live and your reward is ready.',
        nextStepBtn: 'Next step: VIP Loyalty Card',
        prizes: ['Free Coffee', 'Free Dessert', '15% Off Next Visit', 'Free Cold Drink', 'House Cookie', 'Free Iced Tea'],
      },
      loyaltyStep: {
        title: 'Digital VIP Loyalty Card',
        subtitle: 'Guests keep your card on their phone. Simulate counter visits to unlock the 10th-visit reward.',
        memberBadge: 'VIP MEMBER',
        stampsLabel: 'Stamps collected',
        simulateStampBtn: 'Simulate counter visit (+1 stamp)',
        rewardUnlocked: '10/10 reached! Free drink or dessert unlocked.',
        resetBtn: 'Reset demo',
        benefitNote: '100% owned guest list — zero lost paper cards.',
      },
    },
  },
};
