// Textes de présentation des clubs de la poule (section « Le club » des pages /clubs/<slug>/).
// Fougères a sa fiche complète dans clubs.ts ; ici, les 12 autres clubs.
// Faits vérifiés le 06/12/2026 sur les sites officiels des clubs et Wikipédia. Les capacités de
// salle et les points où les sources se contredisent ont été volontairement laissés de côté.
// Balises <b> autorisées. `url` = site officiel du club (bouton « Site officiel du club »).
export const nmClubIntro: Record<string, { url?: string; intro: string[] }> = {
  angers: {
    url: 'https://www.etoile-angers-basket.com',
    intro: [
      "L'<b>Étoile Angers Basket</b> est née en 2017 de la fusion de l'Angers Basket Club et de l'Étoile d'Or Saint-Léonard. Partie de Nationale 2, l'équipe angevine a gravi les échelons en quelques saisons : <b>championne de France de Nationale 1 en 2022</b>, elle a ensuite remporté la <b>Leaders Cup de Pro B en 2023</b>.",
      "De retour en NM1 depuis 2024, l'EAB reçoit ses adversaires à la <b>salle Jean-Bouin</b>, à Angers (Maine-et-Loire). Elle reste l'une des références de la poule.",
    ],
  },
  bordeaux: {
    url: 'https://www.jsa-bmb.fr',
    intro: [
      "Les <b>Jeunes de Saint-Augustin</b> sont nés en 1938 dans le quartier bordelais du même nom. Devenu <b>JSA Bordeaux Métropole Basket</b>, le club a été <b>champion de France de Nationale 1 en 2011</b> et a vu passer dans ses rangs des joueurs devenus internationaux, comme Boris Diaw, Elie Okobo ou Ousmane Dieng.",
      "Promue à l'issue de la saison 2025-2026, la JSA retrouve la NM1 cette saison. Elle joue ses matchs à domicile au <b>Palais des sports de Bordeaux</b> (Gironde).",
    ],
  },
  challans: {
    url: 'https://www.challans-basket.com',
    intro: [
      "Le basket existe à Challans depuis 1936, d'abord comme section de l'Étoile sportive du Marais. Le club, devenu <b>Vendée Challans Basket</b> en 2004, est l'un des grands noms du basket de l'Ouest : il a remporté la <b>Coupe de France en 1983</b> et disputé la Coupe Korać.",
      "<b>Champion de Nationale 1 en 2025</b>, le VCB a passé la saison suivante à l'étage supérieur, en Élite 2, avant de revenir en NM1 en 2026-2027. Il reçoit à la <b>salle Michel-Vrignaud</b>, à Challans (Vendée).",
    ],
  },
  chartres: {
    url: 'https://www.ccbm.fr',
    intro: [
      "Le club est né en 1998 du rapprochement de trois clubs de l'agglomération chartraine, sous le nom d'Union Basket Grand Chartres. Rebaptisé <b>C'Chartres Basket Masculin</b> en 2018, il a connu une ascension rapide jusqu'à la Nationale 1, puis deux passages en <b>Pro B</b>, en 2018-2019 et en 2024-2025.",
      "De retour en NM1, le CCBM joue depuis 2024 au <b>Colisée</b>, la grande salle de Chartres (Eure-et-Loir), qui compte plus de 4 000 places.",
    ],
  },
  laval: {
    url: 'https://www.uslavalbasket.fr',
    intro: [
      "L'<b>US Laval Basket</b> est la section basket de l'Union Sportive Lavalloise, club omnisports né en 1971. Le club mayennais sort d'une saison 2025-2026 exceptionnelle : <b>champion de Nationale 2</b> et vainqueur du <b>Trophée Coupe de France</b>, remporté à Paris.",
      "Cette double réussite lui ouvre les portes de la Nationale 1, que Laval (Mayenne) découvre en 2026-2027 pour la première fois de son histoire.",
    ],
  },
  lorient: {
    url: 'https://www.cep-lorient-basket.bzh',
    intro: [
      "Le <b>CEP Lorient</b> (Cercle d'Éducation Physique) a été fondé en 1934. Dans les années 1980, le club breton a grimpé jusqu'à l'élite du basket français, avec un <b>quart de finale du championnat de France en 1987</b>, avant un dépôt de bilan en 1991 qui l'a renvoyé tout en bas de l'échelle.",
      "Reconstruit patiemment, le CEP est revenu en Nationale 1 en 2016 et a atteint la <b>finale du championnat en 2018</b>. Il reçoit au <b>Palais des sports de Kervaric</b>, à Lorient (Morbihan).",
    ],
  },
  rennes: {
    url: 'https://www.planete-urb.com',
    intro: [
      "L'<b>Union Rennes Basket 35</b>, que tout le monde appelle l'<b>URB</b>, est née en 2009 de l'union de deux clubs rennais, le Rennes PA et l'Avenir de Rennes. Montée une première fois en Nationale 1 en 2012, elle y est installée sans interruption depuis 2020 et a terminé <b>en tête de sa poule en 2022-2023</b>.",
      "L'URB joue à la <b>salle Colette-Besson</b>, à Rennes. Ses rencontres face au Pays de Fougères Basket et à Vitré sont les derbys d'Ille-et-Vilaine de la poule.",
    ],
  },
  sables: {
    url: 'https://www.lsvb.fr',
    intro: [
      "Créé en 2006 sous le nom de Pays des Olonnes Basket, le club est devenu <b>Les Sables Vendée Basket</b> (LSVB) en 2020. Parti du niveau régional, il a rejoint la Nationale 1 en 2020 et s'y est installé, jusqu'à atteindre les <b>demi-finales des play-offs en 2025</b>.",
      "Depuis août 2025, le LSVB joue dans la nouvelle <b>Arena des Sables-d'Olonne</b> (Vendée).",
    ],
  },
  tarbes: {
    url: 'https://www.utlpb65.fr',
    intro: [
      "L'<b>Union Tarbes-Lourdes Pyrénées Basket</b> est née en 2010 de la fusion du Tarbes UB et du Lourdes BC. Le club des Hautes-Pyrénées a enchaîné <b>trois montées consécutives</b> pour rejoindre la Nationale 1 en 2013, et ne l'a plus quittée depuis.",
      "Demi-finaliste des play-offs en 2017 et en 2024, l'UTLPB joue au <b>Palais des sports du quai de l'Adour</b>, à Tarbes. C'est le plus long déplacement de la saison pour les clubs de l'Ouest.",
    ],
  },
  toulouse: {
    url: 'https://www.toulousebc.com',
    intro: [
      "Créé en 2004, le club toulousain a vécu sa plus belle année en 2018 : victoire au <b>Trophée Coupe de France</b>, à Paris-Bercy, premier titre de son histoire, et <b>montée en Nationale 1</b> dans la foulée.",
      "Les <b>Toros</b>, surnom de l'équipe, évoluent en NM1 depuis la saison 2018-2019 et représentent Toulouse (Haute-Garonne) dans la poule.",
    ],
  },
  tours: {
    url: 'https://www.toursmetropolebasket.com',
    intro: [
      "Le <b>Tours Métropole Basket</b> porte ce nom depuis 2021. Il est l'héritier de l'union, en 2014, de deux clubs tourangeaux, le Touraine Basket Club et le PLLL Tours. Arrivé en Nationale 1 en 2018, le TMB a décroché en 2021 une <b>montée en Pro B</b>, où il a joué une saison.",
      "Les <b>Knights</b>, surnom de l'équipe, reçoivent à la <b>Halle Monconseil</b>, à Tours (Indre-et-Loire), et visent régulièrement les play-offs.",
    ],
  },
  vitre: {
    url: 'https://avbb.fr',
    intro: [
      "L'<b>Aurore de Vitré</b> est l'un des plus anciens clubs de Bretagne : l'association omnisports a été fondée en 1908. Sa section basket a été sacrée <b>championne de France de Nationale 2 en 2018</b>.",
      "La <b>Green Squad</b>, surnom de l'équipe, joue à la <b>salle de la Poultière</b>, à Vitré, qui compte 1 499 places depuis l'ouverture de sa nouvelle tribune en 2020. Voisine du Pays de Fougères Basket, l'Aurore dispute avec lui et Rennes les derbys d'Ille-et-Vilaine.",
    ],
  },
};
