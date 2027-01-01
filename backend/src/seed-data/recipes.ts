// Added after the recipes of seed.ts, whose indexes are used by the other fixtures
export const MORE_RECIPES = [
  {
    author: "lucas",
    title: "Blanquette de veau",
    description:
      "Un veau fondant dans une sauce blanche au citron, avec carottes et champignons. Le plat du dimanche par excellence.",
    category: "main_course",
    difficulty: "medium",
    servings: 6,
    prepTime: 30,
    cookTime: 118,
    tags: ["classique", "mijoté", "veau"],
    ingredients: [
      { name: "Épaule de veau", quantity: 1.2, unit: "kg" },
      { name: "Carottes", quantity: 4, unit: "pcs" },
      { name: "Champignons de Paris", quantity: 250, unit: "g" },
      { name: "Oignon piqué de clous de girofle", quantity: 1, unit: "pcs" },
      { name: "Beurre", quantity: 50, unit: "g" },
      { name: "Farine", quantity: 50, unit: "g" },
      { name: "Crème fraîche", quantity: 200, unit: "ml" },
      { name: "Jaunes d'œufs", quantity: 2, unit: "pcs" },
      { name: "Jus de citron", quantity: 1, unit: "tbsp" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Couvrir la viande d'eau froide, porter à frémissement et écumer.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Ajouter les carottes, l'oignon et laisser mijoter à couvert.",
        duration: 90,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Préparer un roux avec le beurre et la farine, puis le mouiller avec le bouillon filtré.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Poêler les champignons.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 5,
        instruction:
          "Hors du feu, lier la sauce avec les jaunes, la crème et le citron, puis y remettre la viande et les légumes."
      }
    ]
  },
  {
    author: "lucas",
    title: "Coq au vin",
    description:
      "Le coq mariné puis mijoté au vin rouge, avec lardons, petits oignons et champignons.",
    category: "main_course",
    difficulty: "medium",
    servings: 6,
    prepTime: 30,
    cookTime: 160,
    tags: ["classique", "mijoté", "volaille", "vin rouge"],
    ingredients: [
      { name: "Coq découpé", quantity: 1, unit: "pcs" },
      { name: "Vin rouge", quantity: 750, unit: "ml" },
      { name: "Lardons fumés", quantity: 150, unit: "g" },
      { name: "Petits oignons", quantity: 12, unit: "pcs" },
      { name: "Champignons de Paris", quantity: 250, unit: "g" },
      { name: "Ail", quantity: 2, unit: "clove" },
      { name: "Farine", quantity: 2, unit: "tbsp" },
      { name: "Bouquet garni", quantity: 1, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Faire mariner le coq dans le vin avec le bouquet garni pendant une nuit au frais."
      },
      {
        order: 2,
        instruction: "Dorer les lardons et les oignons dans une cocotte.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Colorer les morceaux de coq égouttés, puis saupoudrer de farine.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Verser la marinade, ajouter l'ail et mijoter à couvert.",
        duration: 120,
        durationUnit: "min"
      },
      {
        order: 5,
        instruction: "Ajouter les champignons en fin de cuisson.",
        duration: 20,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "lucas",
    title: "Cassoulet de Castelnaudary",
    description:
      "Haricots lingots, confit de canard et saucisse de Toulouse, longuement gratinés au four.",
    category: "main_course",
    difficulty: "hard",
    servings: 8,
    prepTime: 45,
    cookTime: 225,
    tags: ["sud-ouest", "mijoté", "haricots", "hiver"],
    ingredients: [
      { name: "Haricots lingots", quantity: 800, unit: "g" },
      { name: "Cuisses de canard confites", quantity: 4, unit: "pcs" },
      { name: "Saucisse de Toulouse", quantity: 600, unit: "g" },
      { name: "Épaule de porc", quantity: 400, unit: "g" },
      { name: "Couenne", quantity: 200, unit: "g" },
      { name: "Oignon", quantity: 1, unit: "pcs" },
      { name: "Ail", quantity: 4, unit: "clove" },
      { name: "Concentré de tomate", quantity: 1, unit: "tbsp" }
    ],
    steps: [
      { order: 1, instruction: "Faire tremper les haricots toute une nuit." },
      {
        order: 2,
        instruction: "Cuire les haricots avec la couenne, l'oignon et l'ail.",
        duration: 60,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Dorer le porc et la saucisse dans la graisse du confit.",
        duration: 15,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Monter la cassole en alternant haricots et viandes, puis mouiller avec le bouillon."
      },
      {
        order: 5,
        instruction:
          "Enfourner et enfoncer la croûte plusieurs fois pendant la cuisson.",
        duration: 150,
        durationUnit: "min",
        temperature: 150,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "carole",
    title: "Hachis parmentier",
    description:
      "Une purée maison sur un bœuf bien relevé, le tout gratiné. Parfait pour finir un pot-au-feu.",
    category: "main_course",
    difficulty: "easy",
    servings: 6,
    prepTime: 30,
    cookTime: 62,
    tags: ["familial", "bœuf", "pomme de terre"],
    ingredients: [
      { name: "Bœuf haché ou reste de pot-au-feu", quantity: 600, unit: "g" },
      { name: "Pommes de terre à purée", quantity: 1, unit: "kg" },
      { name: "Oignons", quantity: 2, unit: "pcs" },
      { name: "Ail", quantity: 1, unit: "clove" },
      { name: "Lait", quantity: 200, unit: "ml" },
      { name: "Beurre", quantity: 50, unit: "g" },
      { name: "Gruyère râpé", quantity: 80, unit: "g" },
      { name: "Bouquet de persil", quantity: 0.5, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Cuire les pommes de terre à l'eau salée.",
        duration: 25,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Faire fondre les oignons et l'ail, puis ajouter la viande et le persil.",
        duration: 12,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Écraser les pommes de terre avec le lait chaud et le beurre."
      },
      {
        order: 4,
        instruction:
          "Étaler la viande, couvrir de purée et de fromage, puis gratiner.",
        duration: 25,
        durationUnit: "min",
        temperature: 200,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "giulia",
    title: "Lasagnes à la bolognaise",
    description:
      "Des couches généreuses de ragù mijoté, de béchamel et de parmesan.",
    category: "main_course",
    difficulty: "medium",
    servings: 8,
    prepTime: 40,
    cookTime: 115,
    tags: ["italien", "familial", "bœuf", "fromage"],
    ingredients: [
      { name: "Feuilles de lasagne", quantity: 12, unit: "pcs" },
      { name: "Bœuf haché", quantity: 500, unit: "g" },
      { name: "Chair à saucisse", quantity: 150, unit: "g" },
      { name: "Coulis de tomate", quantity: 700, unit: "ml" },
      { name: "Carotte", quantity: 1, unit: "pcs" },
      { name: "Branche de céleri", quantity: 1, unit: "pcs" },
      { name: "Oignon", quantity: 1, unit: "pcs" },
      { name: "Béchamel", quantity: 500, unit: "ml" },
      { name: "Parmesan", quantity: 100, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Faire suer l'oignon, la carotte et le céleri hachés.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Ajouter les viandes, puis le coulis, et laisser mijoter.",
        duration: 60,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Alterner sauce, pâtes, béchamel et parmesan dans un plat."
      },
      {
        order: 4,
        instruction: "Enfourner jusqu'à ce que le dessus soit bien doré.",
        duration: 35,
        durationUnit: "min",
        temperature: 180,
        temperatureUnit: "C"
      },
      {
        order: 5,
        instruction: "Laisser reposer avant de couper.",
        duration: 10,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "giulia",
    title: "Risotto aux champignons",
    description:
      "Un riz crémeux, remué avec patience, avec des champignons poêlés et du parmesan.",
    category: "main_course",
    difficulty: "medium",
    servings: 4,
    prepTime: 15,
    cookTime: 31,
    tags: ["italien", "végétarien", "riz", "automne"],
    ingredients: [
      { name: "Riz arborio", quantity: 320, unit: "g" },
      { name: "Champignons", quantity: 300, unit: "g" },
      { name: "Échalote", quantity: 1, unit: "pcs" },
      { name: "Vin blanc sec", quantity: 100, unit: "ml" },
      { name: "Bouillon de légumes chaud", quantity: 1, unit: "l" },
      { name: "Parmesan", quantity: 60, unit: "g" },
      { name: "Beurre", quantity: 40, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Poêler les champignons à feu vif et les réserver.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Faire suer l'échalote, ajouter le riz et le nacrer.",
        duration: 3,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Déglacer au vin blanc, puis ajouter le bouillon louche après louche en remuant.",
        duration: 18,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Hors du feu, incorporer le beurre, le parmesan et les champignons. Couvrir.",
        duration: 2,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "karim",
    title: "Paella valencienne",
    description:
      "Un riz safrané cuit sans être remué, pour obtenir la fameuse croûte du fond : le socarrat.",
    category: "main_course",
    difficulty: "hard",
    servings: 6,
    prepTime: 35,
    cookTime: 71,
    tags: ["espagnol", "riz", "safran", "à partager"],
    ingredients: [
      { name: "Riz bomba", quantity: 500, unit: "g" },
      { name: "Poulet en morceaux", quantity: 600, unit: "g" },
      { name: "Lapin en morceaux", quantity: 400, unit: "g" },
      { name: "Haricots verts plats", quantity: 200, unit: "g" },
      { name: "Gros haricots blancs", quantity: 200, unit: "g" },
      { name: "Tomates râpées", quantity: 2, unit: "pcs" },
      { name: "Safran", quantity: 1, unit: "pinch" },
      { name: "Paprika doux", quantity: 1, unit: "tsp" },
      { name: "Bouillon", quantity: 1.5, unit: "l" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Dorer longuement les viandes dans l'huile d'olive.",
        duration: 20,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Ajouter les haricots verts, la tomate et le paprika.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Verser le bouillon et le safran, puis laisser mijoter.",
        duration: 20,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Répartir le riz et ne plus remuer.",
        duration: 18,
        durationUnit: "min"
      },
      {
        order: 5,
        instruction: "Couvrir d'un torchon et laisser reposer.",
        duration: 5,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "karim",
    title: "Couscous aux légumes",
    description:
      "Une semoule légère et un bouillon parfumé au ras el-hanout, plein de légumes de saison.",
    category: "main_course",
    difficulty: "medium",
    servings: 6,
    prepTime: 30,
    cookTime: 53,
    tags: ["maghreb", "légumes", "à partager", "végétarien"],
    ingredients: [
      { name: "Semoule moyenne", quantity: 500, unit: "g" },
      { name: "Carottes", quantity: 4, unit: "pcs" },
      { name: "Courgettes", quantity: 3, unit: "pcs" },
      { name: "Navets", quantity: 3, unit: "pcs" },
      { name: "Potiron", quantity: 300, unit: "g" },
      { name: "Pois chiches cuits", quantity: 250, unit: "g" },
      { name: "Ras el-hanout", quantity: 2, unit: "tbsp" },
      { name: "Concentré de tomate", quantity: 2, unit: "tbsp" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Faire revenir les épices et le concentré dans l'huile d'olive.",
        duration: 3,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Ajouter carottes et navets, couvrir d'eau et cuire.",
        duration: 25,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Ajouter courgettes, potiron et pois chiches.",
        duration: 20,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Verser le même volume d'eau bouillante sur la semoule, couvrir, puis égrener avec un peu de beurre.",
        duration: 5,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "karim",
    title: "Tajine de poulet au citron confit",
    description:
      "Poulet fondant, olives vertes et citron confit, dans une sauce courte au safran et au gingembre.",
    category: "main_course",
    difficulty: "medium",
    servings: 4,
    prepTime: 20,
    cookTime: 70,
    tags: ["maghreb", "volaille", "citron", "olives", "mijoté"],
    ingredients: [
      { name: "Cuisses de poulet", quantity: 4, unit: "pcs" },
      { name: "Citrons confits", quantity: 2, unit: "pcs" },
      { name: "Olives vertes", quantity: 150, unit: "g" },
      { name: "Oignons", quantity: 2, unit: "pcs" },
      { name: "Gingembre moulu", quantity: 1, unit: "tsp" },
      { name: "Safran", quantity: 1, unit: "pinch" },
      { name: "Bouquet de coriandre", quantity: 0.5, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Dorer le poulet avec les oignons émincés.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Ajouter les épices et un grand verre d'eau, couvrir et mijoter.",
        duration: 45,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Ajouter les citrons et les olives, et laisser réduire à découvert.",
        duration: 15,
        durationUnit: "min"
      },
      { order: 4, instruction: "Parsemer de coriandre et servir dans le plat." }
    ]
  },
  {
    author: "yann",
    title: "Moules marinières",
    description:
      "Des moules ouvertes au vin blanc avec échalotes et persil. Les frites sont vivement conseillées.",
    category: "main_course",
    difficulty: "easy",
    servings: 4,
    prepTime: 20,
    cookTime: 11,
    tags: ["mer", "rapide", "vin blanc"],
    ingredients: [
      { name: "Moules", quantity: 2, unit: "kg" },
      { name: "Échalotes", quantity: 3, unit: "pcs" },
      { name: "Vin blanc sec", quantity: 250, unit: "ml" },
      { name: "Beurre", quantity: 40, unit: "g" },
      { name: "Bouquet de persil", quantity: 0.5, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Gratter et rincer les moules, et jeter celles qui restent ouvertes."
      },
      {
        order: 2,
        instruction: "Faire fondre les échalotes dans le beurre.",
        duration: 4,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Verser le vin et porter à ébullition.",
        duration: 2,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Ajouter les moules, couvrir et secouer la cocotte jusqu'à ce qu'elles s'ouvrent.",
        duration: 5,
        durationUnit: "min"
      },
      { order: 5, instruction: "Parsemer de persil et servir aussitôt." }
    ]
  },
  {
    author: "karim",
    title: "Pad thaï aux crevettes",
    description:
      "Nouilles de riz sautées, sauce au tamarin, cacahuètes et citron vert, comme au marché de nuit.",
    category: "main_course",
    difficulty: "medium",
    servings: 2,
    prepTime: 20,
    cookTime: 27,
    tags: ["thaï", "crevettes", "nouilles", "rapide"],
    ingredients: [
      { name: "Nouilles de riz plates", quantity: 200, unit: "g" },
      { name: "Crevettes décortiquées", quantity: 200, unit: "g" },
      { name: "Œufs", quantity: 2, unit: "pcs" },
      { name: "Pousses de soja", quantity: 100, unit: "g" },
      { name: "Pâte de tamarin", quantity: 2, unit: "tbsp" },
      { name: "Sauce poisson", quantity: 2, unit: "tbsp" },
      { name: "Sucre de palme", quantity: 1, unit: "tbsp" },
      { name: "Cacahuètes concassées", quantity: 40, unit: "g" },
      { name: "Citron vert", quantity: 1, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Faire tremper les nouilles dans l'eau tiède.",
        duration: 20,
        durationUnit: "min"
      },
      { order: 2, instruction: "Mélanger tamarin, sauce poisson et sucre." },
      {
        order: 3,
        instruction: "Saisir les crevettes au wok et les réserver.",
        duration: 2,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Sauter les nouilles avec la sauce, puis brouiller les œufs sur le côté.",
        duration: 4,
        durationUnit: "min"
      },
      {
        order: 5,
        instruction:
          "Remettre les crevettes et le soja, puis servir avec cacahuètes et citron vert.",
        duration: 1,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "giulia",
    title: "Pizza margherita",
    description:
      "Une pâte maison levée lentement, de la tomate, de la mozzarella et du basilic. Rien de plus.",
    category: "main_course",
    difficulty: "medium",
    servings: 4,
    prepTime: 30,
    cookTime: 139,
    tags: ["italien", "fromage", "végétarien", "à partager"],
    ingredients: [
      { name: "Farine T00", quantity: 500, unit: "g" },
      { name: "Eau", quantity: 325, unit: "ml" },
      { name: "Levure sèche", quantity: 3, unit: "g" },
      { name: "Sel", quantity: 10, unit: "g" },
      { name: "Tomates pelées", quantity: 400, unit: "g" },
      { name: "Mozzarella", quantity: 250, unit: "g" },
      { name: "Feuilles de basilic", quantity: 10, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Pétrir farine, eau, levure et sel jusqu'à obtenir une pâte souple.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Laisser lever à couvert.",
        duration: 120,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Étaler à la main en gardant un bord épais, puis garnir de tomate et de mozzarella."
      },
      {
        order: 4,
        instruction: "Cuire sur une plaque brûlante.",
        duration: 9,
        durationUnit: "min",
        temperature: 250,
        temperatureUnit: "C"
      },
      {
        order: 5,
        instruction: "Ajouter le basilic et un filet d'huile d'olive."
      }
    ]
  },
  {
    author: "giulia",
    title: "Spaghetti alla carbonara",
    description:
      "La vraie, sans crème : œufs, pecorino, guanciale et beaucoup de poivre.",
    category: "main_course",
    difficulty: "easy",
    servings: 4,
    prepTime: 10,
    cookTime: 18,
    tags: ["italien", "rapide", "pâtes"],
    ingredients: [
      { name: "Spaghetti", quantity: 400, unit: "g" },
      { name: "Guanciale", quantity: 150, unit: "g" },
      { name: "Jaunes d'œufs", quantity: 4, unit: "pcs" },
      { name: "Œuf entier", quantity: 1, unit: "pcs" },
      { name: "Pecorino romano", quantity: 80, unit: "g" },
      { name: "Poivre noir concassé", quantity: 1, unit: "tsp" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Faire fondre le guanciale à feu doux jusqu'à ce qu'il soit croustillant.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Cuire les pâtes al dente et garder une louche d'eau de cuisson.",
        duration: 9,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Battre les œufs avec le pecorino et le poivre."
      },
      {
        order: 4,
        instruction:
          "Hors du feu, mélanger pâtes, guanciale et œufs, en détendant avec l'eau de cuisson.",
        duration: 1,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "karim",
    title: "Chili con carne",
    description:
      "Un chili qui mijote tout seul et qui est encore meilleur le lendemain.",
    category: "main_course",
    difficulty: "easy",
    servings: 6,
    prepTime: 20,
    cookTime: 91,
    tags: ["tex-mex", "bœuf", "épicé", "haricots", "à partager"],
    ingredients: [
      { name: "Bœuf haché", quantity: 700, unit: "g" },
      { name: "Haricots rouges cuits", quantity: 500, unit: "g" },
      { name: "Tomates concassées", quantity: 800, unit: "g" },
      { name: "Oignons", quantity: 2, unit: "pcs" },
      { name: "Poivron rouge", quantity: 1, unit: "pcs" },
      { name: "Cumin", quantity: 2, unit: "tsp" },
      { name: "Piment doux", quantity: 1, unit: "tbsp" },
      { name: "Chocolat noir", quantity: 20, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Faire revenir oignons et poivron.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Ajouter la viande et bien la colorer.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Ajouter les épices et les tomates, puis mijoter.",
        duration: 60,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Ajouter les haricots et le chocolat.",
        duration: 15,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "karim",
    title: "Moussaka",
    description:
      "Aubergines fondantes, agneau à la cannelle et béchamel dorée.",
    category: "main_course",
    difficulty: "medium",
    servings: 6,
    prepTime: 40,
    cookTime: 95,
    tags: ["grec", "aubergine", "agneau"],
    ingredients: [
      { name: "Aubergines", quantity: 3, unit: "pcs" },
      { name: "Agneau haché", quantity: 600, unit: "g" },
      { name: "Tomates concassées", quantity: 400, unit: "g" },
      { name: "Oignon", quantity: 1, unit: "pcs" },
      { name: "Cannelle", quantity: 1, unit: "tsp" },
      { name: "Béchamel", quantity: 500, unit: "ml" },
      { name: "Kefalotyri ou parmesan", quantity: 60, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Trancher les aubergines, les huiler et les rôtir.",
        duration: 25,
        durationUnit: "min",
        temperature: 200,
        temperatureUnit: "C"
      },
      {
        order: 2,
        instruction: "Cuire l'agneau avec l'oignon, la cannelle et la tomate.",
        duration: 30,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Alterner aubergines et viande, puis napper de béchamel et de fromage."
      },
      {
        order: 4,
        instruction: "Enfourner jusqu'à belle coloration.",
        duration: 40,
        durationUnit: "min",
        temperature: 180,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "yann",
    title: "Galettes bretonnes complètes",
    description:
      "Galette de blé noir, œuf miroir, jambon et emmental. Avec une bolée de cidre, évidemment.",
    category: "main_course",
    difficulty: "easy",
    servings: 4,
    prepTime: 15,
    cookTime: 70,
    tags: ["breton", "sarrasin", "rapide", "jambon"],
    ingredients: [
      { name: "Farine de sarrasin", quantity: 250, unit: "g" },
      { name: "Eau", quantity: 550, unit: "ml" },
      { name: "Gros sel", quantity: 1, unit: "tsp" },
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Jambon blanc", quantity: 4, unit: "slice" },
      { name: "Emmental râpé", quantity: 120, unit: "g" },
      { name: "Beurre demi-sel", quantity: 40, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Mélanger farine, sel et eau, puis battre vigoureusement.",
        duration: 5,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Laisser reposer la pâte au frais.",
        duration: 60,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Étaler une louche sur une poêle très chaude et beurrée.",
        duration: 2,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Garnir de fromage, de jambon et d'un œuf, puis replier les bords.",
        duration: 3,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "carole",
    title: "Poulet rôti aux herbes",
    description:
      "Une peau croustillante, une chair juteuse et un jus à saucer.",
    category: "main_course",
    difficulty: "easy",
    servings: 4,
    prepTime: 10,
    cookTime: 80,
    tags: ["volaille", "familial", "classique"],
    ingredients: [
      { name: "Poulet fermier", quantity: 1.5, unit: "kg" },
      { name: "Beurre mou", quantity: 60, unit: "g" },
      { name: "Brins de thym", quantity: 4, unit: "pcs" },
      { name: "Brins de romarin", quantity: 2, unit: "pcs" },
      { name: "Citron", quantity: 1, unit: "pcs" },
      { name: "Ail", quantity: 6, unit: "clove" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Glisser le beurre aux herbes sous la peau et le citron à l'intérieur."
      },
      {
        order: 2,
        instruction: "Enfourner avec l'ail en chemise.",
        duration: 20,
        durationUnit: "min",
        temperature: 220,
        temperatureUnit: "C"
      },
      {
        order: 3,
        instruction: "Baisser le four et arroser régulièrement.",
        duration: 50,
        durationUnit: "min",
        temperature: 180,
        temperatureUnit: "C"
      },
      {
        order: 4,
        instruction: "Laisser reposer sous une feuille de papier cuisson.",
        duration: 10,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "karim",
    title: "Gaspacho andalou",
    description:
      "La soupe froide des journées trop chaudes : tomates bien mûres, concombre et poivron.",
    category: "starter",
    difficulty: "easy",
    servings: 4,
    prepTime: 20,
    cookTime: 124,
    tags: ["espagnol", "été", "vegan", "sans cuisson"],
    ingredients: [
      { name: "Tomates bien mûres", quantity: 1, unit: "kg" },
      { name: "Concombre", quantity: 0.5, unit: "pcs" },
      { name: "Poivron rouge", quantity: 1, unit: "pcs" },
      { name: "Ail", quantity: 1, unit: "clove" },
      { name: "Pain rassis", quantity: 1, unit: "slice" },
      { name: "Huile d'olive", quantity: 60, unit: "ml" },
      { name: "Vinaigre de Xérès", quantity: 2, unit: "tbsp" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Couper grossièrement les légumes et tremper le pain."
      },
      {
        order: 2,
        instruction: "Mixer très finement en versant l'huile en filet.",
        duration: 4,
        durationUnit: "min"
      },
      { order: 3, instruction: "Passer au tamis et assaisonner." },
      {
        order: 4,
        instruction: "Réserver au frais avant de servir.",
        duration: 120,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "carole",
    title: "Œufs mimosa",
    description:
      "Le classique du bistrot : des œufs durs garnis d'une mayonnaise au jaune et à la ciboulette.",
    category: "starter",
    difficulty: "easy",
    servings: 4,
    prepTime: 15,
    cookTime: 10,
    tags: ["classique", "rapide", "œufs", "bistrot"],
    ingredients: [
      { name: "Œufs", quantity: 6, unit: "pcs" },
      { name: "Mayonnaise", quantity: 4, unit: "tbsp" },
      { name: "Moutarde", quantity: 1, unit: "tsp" },
      { name: "Botte de ciboulette", quantity: 0.5, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Cuire les œufs durs, puis les refroidir dans l'eau glacée.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Couper en deux, retirer les jaunes et en garder un tiers pour le décor."
      },
      {
        order: 3,
        instruction:
          "Mélanger le reste avec la mayonnaise, la moutarde et la ciboulette."
      },
      {
        order: 4,
        instruction: "Garnir les blancs et parsemer de jaune émietté."
      }
    ]
  },
  {
    author: "emma",
    title: "Velouté de potiron",
    description:
      "Doux, orange et réconfortant, avec une pointe de muscade et quelques graines grillées.",
    category: "starter",
    difficulty: "easy",
    servings: 4,
    prepTime: 15,
    cookTime: 32,
    tags: ["automne", "soupe", "végétarien"],
    ingredients: [
      { name: "Potiron", quantity: 1, unit: "kg" },
      { name: "Pomme de terre", quantity: 1, unit: "pcs" },
      { name: "Oignon", quantity: 1, unit: "pcs" },
      { name: "Bouillon de légumes", quantity: 700, unit: "ml" },
      { name: "Crème liquide", quantity: 100, unit: "ml" },
      { name: "Muscade", quantity: 1, unit: "pinch" },
      { name: "Graines de courge", quantity: 30, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Faire suer l'oignon.",
        duration: 5,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Ajouter potiron, pomme de terre et bouillon, et cuire.",
        duration: 25,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Mixer avec la crème et la muscade.",
        duration: 2,
        durationUnit: "min"
      },
      { order: 4, instruction: "Parsemer de graines de courge grillées." }
    ]
  },
  {
    author: "giulia",
    title: "Carpaccio de bœuf",
    description:
      "De fines tranches de bœuf cru, huile d'olive, citron et copeaux de parmesan.",
    category: "starter",
    difficulty: "easy",
    servings: 4,
    prepTime: 20,
    cookTime: 30,
    tags: ["italien", "sans cuisson", "bœuf"],
    ingredients: [
      { name: "Filet de bœuf", quantity: 400, unit: "g" },
      { name: "Parmesan", quantity: 50, unit: "g" },
      { name: "Roquette", quantity: 50, unit: "g" },
      { name: "Huile d'olive", quantity: 4, unit: "tbsp" },
      { name: "Citron", quantity: 1, unit: "pcs" },
      { name: "Câpres", quantity: 1, unit: "tbsp" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Raffermir la viande au congélateur.",
        duration: 30,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "La trancher très finement et la disposer sur des assiettes froides."
      },
      {
        order: 3,
        instruction:
          "Arroser d'huile et de citron, puis ajouter roquette, câpres et copeaux de parmesan."
      }
    ]
  },
  {
    author: "sophie",
    title: "Salade César",
    description:
      "Romaine croquante, croûtons à l'ail, parmesan et une sauce aux anchois bien crémeuse.",
    category: "starter",
    difficulty: "easy",
    servings: 4,
    prepTime: 20,
    cookTime: 12,
    tags: ["salade", "volaille", "été"],
    ingredients: [
      { name: "Cœurs de romaine", quantity: 2, unit: "pcs" },
      { name: "Blancs de poulet", quantity: 2, unit: "pcs" },
      { name: "Croûtons", quantity: 100, unit: "g" },
      { name: "Parmesan", quantity: 50, unit: "g" },
      { name: "Filets d'anchois", quantity: 4, unit: "pcs" },
      { name: "Jaune d'œuf", quantity: 1, unit: "pcs" },
      { name: "Huile", quantity: 100, unit: "ml" },
      { name: "Jus de citron", quantity: 1, unit: "tbsp" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Griller le poulet et le trancher.",
        duration: 12,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Mixer anchois, jaune d'œuf et citron, puis monter à l'huile."
      },
      { order: 3, instruction: "Mélanger la salade et la sauce." },
      {
        order: 4,
        instruction: "Ajouter poulet, croûtons et copeaux de parmesan."
      }
    ]
  },
  {
    author: "carole",
    title: "Gougères au comté",
    description:
      "Petits choux au fromage, dorés et creux, à servir tièdes. Il n'en reste jamais.",
    category: "appetizer",
    difficulty: "medium",
    servings: 8,
    prepTime: 20,
    cookTime: 27,
    tags: ["apéritif", "fromage", "bourgogne"],
    ingredients: [
      { name: "Eau", quantity: 250, unit: "ml" },
      { name: "Beurre", quantity: 100, unit: "g" },
      { name: "Farine", quantity: 150, unit: "g" },
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Comté râpé", quantity: 150, unit: "g" },
      { name: "Muscade", quantity: 1, unit: "pinch" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Porter l'eau et le beurre à ébullition, puis verser la farine d'un coup."
      },
      {
        order: 2,
        instruction: "Dessécher la pâte sur le feu.",
        duration: 2,
        durationUnit: "min"
      },
      { order: 3, instruction: "Incorporer les œufs un à un, puis le comté." },
      {
        order: 4,
        instruction: "Former des petits tas et enfourner sans ouvrir la porte.",
        duration: 25,
        durationUnit: "min",
        temperature: 190,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "karim",
    title: "Guacamole",
    description:
      "Des avocats écrasés à la fourchette, du citron vert et de la coriandre. Surtout pas de mixeur.",
    category: "appetizer",
    difficulty: "easy",
    servings: 4,
    prepTime: 10,
    cookTime: 0,
    tags: ["mexicain", "apéritif", "vegan", "rapide", "sans cuisson"],
    ingredients: [
      { name: "Avocats mûrs", quantity: 3, unit: "pcs" },
      { name: "Tomate", quantity: 1, unit: "pcs" },
      { name: "Oignon rouge", quantity: 0.5, unit: "pcs" },
      { name: "Citron vert", quantity: 1, unit: "pcs" },
      { name: "Bouquet de coriandre", quantity: 0.5, unit: "pcs" },
      { name: "Piment", quantity: 1, unit: "pinch" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Écraser les avocats avec le jus de citron vert."
      },
      {
        order: 2,
        instruction:
          "Ajouter la tomate, l'oignon et la coriandre finement hachés."
      },
      { order: 3, instruction: "Saler, pimenter et servir aussitôt." }
    ]
  },
  {
    author: "karim",
    title: "Falafels",
    description:
      "Croustillants dehors, verts et moelleux dedans, grâce aux pois chiches crus trempés.",
    category: "appetizer",
    difficulty: "medium",
    servings: 4,
    prepTime: 25,
    cookTime: 65,
    tags: ["libanais", "vegan", "pois chiches", "apéritif"],
    ingredients: [
      { name: "Pois chiches secs", quantity: 250, unit: "g" },
      { name: "Oignon", quantity: 1, unit: "pcs" },
      { name: "Ail", quantity: 3, unit: "clove" },
      { name: "Bouquet de persil", quantity: 1, unit: "pcs" },
      { name: "Bouquet de coriandre", quantity: 1, unit: "pcs" },
      { name: "Cumin", quantity: 2, unit: "tsp" },
      { name: "Levure chimique", quantity: 1, unit: "tsp" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Faire tremper les pois chiches pendant 24 heures."
      },
      {
        order: 2,
        instruction: "Mixer tous les ingrédients sans chercher une purée lisse."
      },
      {
        order: 3,
        instruction: "Laisser reposer au frais.",
        duration: 60,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Former des boulettes et les frire par petites quantités.",
        duration: 5,
        durationUnit: "min",
        temperature: 175,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "giulia",
    title: "Bruschetta tomate basilic",
    description:
      "Du pain grillé frotté à l'ail, et des tomates qui ont le goût de tomate.",
    category: "appetizer",
    difficulty: "easy",
    servings: 4,
    prepTime: 10,
    cookTime: 13,
    tags: ["italien", "apéritif", "été", "rapide", "vegan"],
    ingredients: [
      { name: "Pain de campagne", quantity: 4, unit: "slice" },
      { name: "Tomates", quantity: 4, unit: "pcs" },
      { name: "Ail", quantity: 1, unit: "clove" },
      { name: "Feuilles de basilic", quantity: 10, unit: "pcs" },
      { name: "Huile d'olive", quantity: 3, unit: "tbsp" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Couper les tomates en dés, saler et laisser égoutter.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Griller le pain et le frotter à l'ail.",
        duration: 3,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Garnir de tomates et de basilic, puis arroser d'huile d'olive."
      }
    ]
  },
  {
    author: "emma",
    title: "Purée de pommes de terre",
    description:
      "Beaucoup de beurre, un peu de lait chaud et un presse-purée. Le reste est superflu.",
    category: "side_dish",
    difficulty: "easy",
    servings: 4,
    prepTime: 15,
    cookTime: 34,
    tags: ["familial", "pomme de terre", "végétarien", "classique"],
    ingredients: [
      { name: "Pommes de terre ratte", quantity: 1, unit: "kg" },
      { name: "Beurre froid", quantity: 200, unit: "g" },
      { name: "Lait entier", quantity: 200, unit: "ml" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Cuire les pommes de terre avec leur peau.",
        duration: 30,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Les éplucher et les passer au moulin à légumes."
      },
      {
        order: 3,
        instruction: "Dessécher la purée à feu doux.",
        duration: 4,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Incorporer le beurre en morceaux, puis le lait bouillant."
      }
    ]
  },
  {
    author: "emma",
    title: "Tian de légumes",
    description:
      "Aubergines, courgettes et tomates en rangs serrés, confites lentement au four.",
    category: "side_dish",
    difficulty: "easy",
    servings: 6,
    prepTime: 25,
    cookTime: 87,
    tags: ["provençal", "été", "légumes", "vegan"],
    ingredients: [
      { name: "Aubergines", quantity: 2, unit: "pcs" },
      { name: "Courgettes", quantity: 3, unit: "pcs" },
      { name: "Tomates", quantity: 5, unit: "pcs" },
      { name: "Oignons", quantity: 2, unit: "pcs" },
      { name: "Ail", quantity: 2, unit: "clove" },
      { name: "Huile d'olive", quantity: 4, unit: "tbsp" },
      { name: "Brins de thym", quantity: 4, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Faire fondre les oignons et les étaler au fond du plat.",
        duration: 12,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Trancher les légumes et les ranger en alternance."
      },
      {
        order: 3,
        instruction:
          "Arroser d'huile, parsemer de thym et d'ail, puis enfourner.",
        duration: 75,
        durationUnit: "min",
        temperature: 170,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "yann",
    title: "Frites maison",
    description:
      "Le secret tient en deux bains : un pour cuire, un pour dorer.",
    category: "side_dish",
    difficulty: "medium",
    servings: 4,
    prepTime: 20,
    cookTime: 30,
    tags: ["pomme de terre", "belge", "vegan", "familial"],
    ingredients: [
      { name: "Pommes de terre Bintje", quantity: 1, unit: "kg" },
      { name: "Huile de friture", quantity: 2, unit: "l" },
      { name: "Sel fin", quantity: 1, unit: "tsp" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Tailler les pommes de terre, les rincer et bien les sécher."
      },
      {
        order: 2,
        instruction: "Premier bain, sans coloration.",
        duration: 7,
        durationUnit: "min",
        temperature: 150,
        temperatureUnit: "C"
      },
      {
        order: 3,
        instruction: "Laisser refroidir.",
        duration: 20,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Second bain, jusqu'à ce qu'elles soient dorées.",
        duration: 3,
        durationUnit: "min",
        temperature: 180,
        temperatureUnit: "C"
      },
      { order: 5, instruction: "Égoutter et saler aussitôt." }
    ]
  },
  {
    author: "ines",
    title: "Mousse au chocolat",
    description:
      "Trois ingrédients, un bon chocolat et un peu de patience au frais.",
    category: "dessert",
    difficulty: "easy",
    servings: 6,
    prepTime: 20,
    cookTime: 185,
    tags: ["chocolat", "classique", "sans cuisson"],
    ingredients: [
      { name: "Chocolat noir", quantity: 200, unit: "g" },
      { name: "Œufs", quantity: 6, unit: "pcs" },
      { name: "Sel", quantity: 1, unit: "pinch" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Faire fondre le chocolat au bain-marie et le laisser tiédir.",
        duration: 5,
        durationUnit: "min"
      },
      { order: 2, instruction: "Incorporer les jaunes." },
      {
        order: 3,
        instruction:
          "Monter les blancs en neige avec le sel, puis les ajouter délicatement en trois fois."
      },
      {
        order: 4,
        instruction: "Laisser prendre au frais.",
        duration: 180,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "ines",
    title: "Île flottante",
    description:
      "Un blanc en neige léger posé sur une crème anglaise à la vanille, avec un trait de caramel.",
    category: "dessert",
    difficulty: "medium",
    servings: 4,
    prepTime: 25,
    cookTime: 20,
    tags: ["classique", "œufs", "vanille", "bistrot"],
    ingredients: [
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Lait entier", quantity: 500, unit: "ml" },
      { name: "Sucre", quantity: 120, unit: "g" },
      { name: "Gousse de vanille", quantity: 1, unit: "pcs" },
      { name: "Amandes effilées", quantity: 30, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Infuser la vanille dans le lait chaud.",
        duration: 10,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Cuire la crème avec les jaunes et la moitié du sucre, sans la faire bouillir.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction:
          "Monter les blancs, les serrer avec le reste du sucre, puis les pocher.",
        duration: 2,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Poser les blancs sur la crème froide, ajouter caramel et amandes."
      }
    ]
  },
  {
    author: "ines",
    title: "Clafoutis aux cerises",
    description:
      "Avec les noyaux, comme en Limousin : ils donnent un léger goût d'amande.",
    category: "dessert",
    difficulty: "easy",
    servings: 6,
    prepTime: 15,
    cookTime: 40,
    tags: ["fruits", "cerise", "limousin", "été"],
    ingredients: [
      { name: "Cerises noires", quantity: 600, unit: "g" },
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Sucre", quantity: 100, unit: "g" },
      { name: "Farine", quantity: 100, unit: "g" },
      { name: "Lait", quantity: 300, unit: "ml" },
      { name: "Beurre", quantity: 30, unit: "g" }
    ],
    steps: [
      { order: 1, instruction: "Beurrer un plat et y ranger les cerises." },
      {
        order: 2,
        instruction:
          "Fouetter œufs et sucre, puis ajouter la farine et le lait."
      },
      {
        order: 3,
        instruction: "Verser sur les cerises et enfourner.",
        duration: 40,
        durationUnit: "min",
        temperature: 180,
        temperatureUnit: "C"
      },
      { order: 4, instruction: "Servir tiède." }
    ]
  },
  {
    author: "giulia",
    title: "Tiramisu",
    description:
      "Mascarpone aérien, biscuits imbibés de café serré et cacao amer.",
    category: "dessert",
    difficulty: "easy",
    servings: 6,
    prepTime: 25,
    cookTime: 245,
    tags: ["italien", "café", "sans cuisson"],
    ingredients: [
      { name: "Mascarpone", quantity: 250, unit: "g" },
      { name: "Œufs", quantity: 3, unit: "pcs" },
      { name: "Sucre", quantity: 80, unit: "g" },
      { name: "Biscuits à la cuillère", quantity: 24, unit: "pcs" },
      { name: "Café fort froid", quantity: 300, unit: "ml" },
      { name: "Cacao amer", quantity: 2, unit: "tbsp" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Blanchir les jaunes avec le sucre, puis ajouter le mascarpone.",
        duration: 5,
        durationUnit: "min"
      },
      { order: 2, instruction: "Incorporer les blancs montés en neige." },
      {
        order: 3,
        instruction:
          "Tremper rapidement les biscuits et alterner avec la crème."
      },
      {
        order: 4,
        instruction: "Réserver au frais, puis poudrer de cacao.",
        duration: 240,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "ines",
    title: "Profiteroles",
    description:
      "Des choux croustillants, une glace vanille et une sauce au chocolat versée bien chaude.",
    category: "dessert",
    difficulty: "hard",
    servings: 6,
    prepTime: 40,
    cookTime: 50,
    tags: ["chocolat", "classique", "glace", "bistrot"],
    ingredients: [
      { name: "Eau", quantity: 250, unit: "ml" },
      { name: "Beurre", quantity: 100, unit: "g" },
      { name: "Farine", quantity: 150, unit: "g" },
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Glace vanille", quantity: 500, unit: "ml" },
      { name: "Chocolat noir", quantity: 150, unit: "g" },
      { name: "Crème liquide", quantity: 100, unit: "ml" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Préparer la pâte à choux et la pocher sur une plaque.",
        duration: 15,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Cuire sans ouvrir le four.",
        duration: 30,
        durationUnit: "min",
        temperature: 180,
        temperatureUnit: "C"
      },
      {
        order: 3,
        instruction: "Faire fondre le chocolat dans la crème chaude.",
        duration: 5,
        durationUnit: "min"
      },
      { order: 4, instruction: "Garnir les choux de glace et napper de sauce." }
    ]
  },
  {
    author: "yann",
    title: "Tarte au citron meringuée",
    description:
      "Une crème bien acide, une pâte sablée et une meringue dorée au chalumeau.",
    category: "dessert",
    difficulty: "hard",
    servings: 8,
    prepTime: 45,
    cookTime: 91,
    tags: ["citron", "tarte", "meringue"],
    ingredients: [
      { name: "Pâte sablée", quantity: 1, unit: "pcs" },
      { name: "Citrons", quantity: 4, unit: "pcs" },
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Sucre", quantity: 200, unit: "g" },
      { name: "Beurre", quantity: 100, unit: "g" },
      { name: "Blancs d'œufs", quantity: 3, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Cuire la pâte à blanc.",
        duration: 20,
        durationUnit: "min",
        temperature: 170,
        temperatureUnit: "C"
      },
      {
        order: 2,
        instruction:
          "Cuire jus de citron, œufs et la moitié du sucre en fouettant.",
        duration: 8,
        durationUnit: "min"
      },
      {
        order: 3,
        instruction: "Ajouter le beurre, verser sur le fond et refroidir.",
        duration: 60,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction:
          "Monter la meringue avec le reste du sucre, la pocher et la dorer.",
        duration: 3,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "ines",
    title: "Fondant au chocolat",
    description:
      "Un cœur coulant et presque pas de farine. À surveiller à la minute près.",
    category: "dessert",
    difficulty: "easy",
    servings: 6,
    prepTime: 10,
    cookTime: 14,
    tags: ["chocolat", "rapide"],
    ingredients: [
      { name: "Chocolat noir", quantity: 200, unit: "g" },
      { name: "Beurre", quantity: 150, unit: "g" },
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Sucre", quantity: 120, unit: "g" },
      { name: "Farine", quantity: 50, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Fondre le chocolat et le beurre.",
        duration: 4,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Fouetter œufs et sucre, puis tout mélanger avec la farine."
      },
      {
        order: 3,
        instruction: "Verser dans des moules beurrés et cuire.",
        duration: 10,
        durationUnit: "min",
        temperature: 200,
        temperatureUnit: "C"
      },
      { order: 4, instruction: "Démouler aussitôt." }
    ]
  },
  {
    author: "yann",
    title: "Crêpes sucrées",
    description:
      "La pâte de la Chandeleur, sans grumeaux, avec un peu de beurre noisette.",
    category: "dessert",
    difficulty: "easy",
    servings: 4,
    prepTime: 10,
    cookTime: 50,
    tags: ["breton", "rapide", "familial", "goûter"],
    ingredients: [
      { name: "Farine", quantity: 250, unit: "g" },
      { name: "Œufs", quantity: 4, unit: "pcs" },
      { name: "Lait", quantity: 500, unit: "ml" },
      { name: "Beurre noisette", quantity: 50, unit: "g" },
      { name: "Sucre", quantity: 2, unit: "tbsp" },
      { name: "Sel", quantity: 1, unit: "pinch" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Creuser un puits dans la farine et y mélanger les œufs."
      },
      { order: 2, instruction: "Verser le lait peu à peu, puis le beurre." },
      {
        order: 3,
        instruction: "Laisser reposer.",
        duration: 30,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Cuire à la poêle bien chaude, des deux côtés.",
        duration: 20,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "ines",
    title: "Cookies aux pépites de chocolat",
    description:
      "Croustillants au bord, moelleux au centre. Sortez-les quand ils semblent encore trop mous.",
    category: "snack",
    difficulty: "easy",
    servings: 12,
    prepTime: 15,
    cookTime: 45,
    tags: ["chocolat", "goûter", "rapide"],
    ingredients: [
      { name: "Farine", quantity: 220, unit: "g" },
      { name: "Beurre mou", quantity: 120, unit: "g" },
      { name: "Cassonade", quantity: 100, unit: "g" },
      { name: "Sucre", quantity: 60, unit: "g" },
      { name: "Œuf", quantity: 1, unit: "pcs" },
      { name: "Pépites de chocolat", quantity: 200, unit: "g" },
      { name: "Levure chimique", quantity: 1, unit: "tsp" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Crémer le beurre et les sucres, puis ajouter l'œuf.",
        duration: 4,
        durationUnit: "min"
      },
      { order: 2, instruction: "Incorporer farine, levure et pépites." },
      {
        order: 3,
        instruction: "Former des boules et les reposer au frais.",
        duration: 30,
        durationUnit: "min"
      },
      {
        order: 4,
        instruction: "Cuire en les espaçant bien.",
        duration: 11,
        durationUnit: "min",
        temperature: 180,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "ines",
    title: "Financiers aux amandes",
    description:
      "Petits gâteaux au beurre noisette, idéaux pour utiliser ses blancs d'œufs.",
    category: "snack",
    difficulty: "easy",
    servings: 12,
    prepTime: 15,
    cookTime: 19,
    tags: ["amande", "goûter"],
    ingredients: [
      { name: "Poudre d'amandes", quantity: 100, unit: "g" },
      { name: "Sucre glace", quantity: 150, unit: "g" },
      { name: "Farine", quantity: 50, unit: "g" },
      { name: "Blancs d'œufs", quantity: 4, unit: "pcs" },
      { name: "Beurre", quantity: 120, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Cuire le beurre jusqu'à ce qu'il sente la noisette.",
        duration: 6,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction:
          "Mélanger les poudres, puis ajouter les blancs et le beurre tiédi."
      },
      {
        order: 3,
        instruction: "Garnir les moules et enfourner.",
        duration: 13,
        durationUnit: "min",
        temperature: 190,
        temperatureUnit: "C"
      }
    ]
  },
  {
    author: "yann",
    title: "Gaufres de Bruxelles",
    description:
      "Légères et croustillantes, grâce aux blancs montés et à la levure de boulanger.",
    category: "snack",
    difficulty: "medium",
    servings: 6,
    prepTime: 20,
    cookTime: 64,
    tags: ["belge", "goûter", "familial"],
    ingredients: [
      { name: "Farine", quantity: 300, unit: "g" },
      { name: "Lait tiède", quantity: 400, unit: "ml" },
      { name: "Œufs", quantity: 3, unit: "pcs" },
      { name: "Beurre fondu", quantity: 100, unit: "g" },
      { name: "Levure fraîche", quantity: 10, unit: "g" },
      { name: "Sucre", quantity: 30, unit: "g" }
    ],
    steps: [
      {
        order: 1,
        instruction:
          "Délayer la levure dans le lait, puis ajouter farine, sucre, jaunes et beurre."
      },
      {
        order: 2,
        instruction: "Laisser lever.",
        duration: 60,
        durationUnit: "min"
      },
      { order: 3, instruction: "Incorporer les blancs montés en neige." },
      {
        order: 4,
        instruction: "Cuire au gaufrier bien chaud.",
        duration: 4,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "carole",
    title: "Chocolat chaud à l'ancienne",
    description: "Épais, intense et préparé avec du vrai chocolat.",
    category: "beverage",
    difficulty: "easy",
    servings: 2,
    prepTime: 5,
    cookTime: 7,
    tags: ["chocolat", "hiver", "goûter", "rapide"],
    ingredients: [
      { name: "Lait entier", quantity: 400, unit: "ml" },
      { name: "Chocolat noir", quantity: 100, unit: "g" },
      { name: "Crème liquide", quantity: 50, unit: "ml" },
      { name: "Cannelle", quantity: 1, unit: "pinch" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Chauffer le lait, la crème et la cannelle.",
        duration: 4,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Ajouter le chocolat haché hors du feu et fouetter."
      },
      {
        order: 3,
        instruction: "Remettre à feu doux pour épaissir.",
        duration: 3,
        durationUnit: "min"
      }
    ]
  },
  {
    author: "sophie",
    title: "Thé glacé à la pêche",
    description:
      "Une infusion à froid, sans amertume, avec des pêches bien mûres.",
    category: "beverage",
    difficulty: "easy",
    servings: 6,
    prepTime: 10,
    cookTime: 360,
    tags: ["été", "fruits", "sans cuisson"],
    ingredients: [
      { name: "Eau", quantity: 1.5, unit: "l" },
      { name: "Thé noir", quantity: 4, unit: "tsp" },
      { name: "Pêches", quantity: 3, unit: "pcs" },
      { name: "Miel", quantity: 2, unit: "tbsp" },
      { name: "Citron", quantity: 1, unit: "pcs" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Infuser le thé à froid au réfrigérateur.",
        duration: 360,
        durationUnit: "min"
      },
      { order: 2, instruction: "Mixer deux pêches avec le miel et le citron." },
      {
        order: 3,
        instruction:
          "Filtrer, mélanger et servir avec des glaçons et la dernière pêche en tranches."
      }
    ]
  },
  {
    author: "carole",
    title: "Mayonnaise maison",
    description:
      "Tous les ingrédients à la même température, et elle prend à tous les coups.",
    category: "sauce",
    difficulty: "easy",
    servings: 6,
    prepTime: 5,
    cookTime: 5,
    tags: ["rapide", "classique", "sans cuisson", "œufs"],
    ingredients: [
      { name: "Jaune d'œuf", quantity: 1, unit: "pcs" },
      { name: "Moutarde", quantity: 1, unit: "tsp" },
      { name: "Huile de tournesol", quantity: 200, unit: "ml" },
      { name: "Vinaigre", quantity: 1, unit: "tsp" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Mélanger le jaune, la moutarde et le sel.",
        duration: 1,
        durationUnit: "min"
      },
      {
        order: 2,
        instruction: "Verser l'huile en filet sans cesser de fouetter.",
        duration: 4,
        durationUnit: "min"
      },
      { order: 3, instruction: "Détendre avec le vinaigre." }
    ]
  },
  {
    author: "giulia",
    title: "Pesto à la génoise",
    description:
      "Basilic frais, pignons, parmesan et huile d'olive, au mortier si vous avez le courage.",
    category: "sauce",
    difficulty: "easy",
    servings: 4,
    prepTime: 10,
    cookTime: 3,
    tags: ["italien", "basilic", "rapide", "sans cuisson", "végétarien"],
    ingredients: [
      { name: "Basilic frais", quantity: 60, unit: "g" },
      { name: "Pignons de pin", quantity: 30, unit: "g" },
      { name: "Parmesan", quantity: 50, unit: "g" },
      { name: "Ail", quantity: 1, unit: "clove" },
      { name: "Huile d'olive", quantity: 100, unit: "ml" }
    ],
    steps: [
      {
        order: 1,
        instruction: "Torréfier légèrement les pignons.",
        duration: 3,
        durationUnit: "min"
      },
      { order: 2, instruction: "Piler l'ail, les pignons et le basilic." },
      { order: 3, instruction: "Ajouter le parmesan, puis l'huile en filet." }
    ]
  }
]
