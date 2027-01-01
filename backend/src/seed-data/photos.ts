// Photos from Wikimedia Commons, by recipe title
const PHOTOS: Record<string, string> = {
  "Quiche Lorraine":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/54._Quiche_lorraine.jpg/960px-54._Quiche_lorraine.jpg",
  "Tarte Tatin aux Pommes":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Tarte_Tatin_a_la_Michalak.jpg/960px-Tarte_Tatin_a_la_Michalak.jpg",
  "Crème Brûlée à la Vanille":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Creme_brul%C3%A9e.jpg/960px-Creme_brul%C3%A9e.jpg",
  "Soupe à l'Oignon Gratinée":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Soupe_%C3%A0_l%27oignon_01.JPG/960px-Soupe_%C3%A0_l%27oignon_01.JPG",
  "Vinaigrette à la Moutarde de Dijon":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Vinaigrette_dressing_with_a_chopped_salad.jpg/960px-Vinaigrette_dressing_with_a_chopped_salad.jpg",
  "Ratatouille Provençale":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Ratatouille_001.jpg/960px-Ratatouille_001.jpg",
  "Tapenade d'Olives Noires":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Tapenade_01.jpg/960px-Tapenade_01.jpg",
  "Bouillabaisse Marseillaise":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Bouillabaisse_01.jpg/960px-Bouillabaisse_01.jpg",
  "Gratin Dauphinois":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Gratin_dauphinois.jpg/960px-Gratin_dauphinois.jpg",
  "Limonade Maison à la Menthe":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Lemon_%26_Mint.jpg/960px-Lemon_%26_Mint.jpg",
  "Bœuf Bourguignon":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Boeuf_Bourguignon_2022.jpg/960px-Boeuf_Bourguignon_2022.jpg",
  "Pain Perdu à la Brioche":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/FrenchToast.JPG/960px-FrenchToast.JPG",
  "Carbonnade Flamande":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Jielbeaumadier_carbonade_flamande_2010.jpg/960px-Jielbeaumadier_carbonade_flamande_2010.jpg",
  "Salade Niçoise":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/Salade_ni%C3%A7oise_%287545098258%29.jpg/960px-Salade_ni%C3%A7oise_%287545098258%29.jpg",
  "Sauce Béchamel":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/2021_Sos_beszamelowy.jpg/960px-2021_Sos_beszamelowy.jpg",
  "Buddha Bowl Végétarien":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/BuddhaBowlLot.jpg/960px-BuddhaBowlLot.jpg",
  "Smoothie Vert Détox":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Kiwi_Smoothie.jpg/960px-Kiwi_Smoothie.jpg",
  "Houmous Maison":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Houmous.jpg/960px-Houmous.jpg",
  "Taboulé Oriental":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Tabouleh_1.JPG/960px-Tabouleh_1.JPG",
  "Cheesecake Vegan aux Myrtilles":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Cheesecake_mit_Beeren.jpg/960px-Cheesecake_mit_Beeren.jpg",
  "Velouté de Lentilles Corail au Lait de Coco":
    "https://upload.wikimedia.org/wikipedia/commons/6/61/EgFoodLentilSoup.jpg",
  "Madeleines au Citron":
    "https://upload.wikimedia.org/wikipedia/commons/1/10/Madeleines_pic.jpg",
  "Pistou Provençal":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Pistou_00.jpg/960px-Pistou_00.jpg",
  "Potée Auvergnate":
    "https://upload.wikimedia.org/wikipedia/commons/4/47/La_Thuili%C3%A8re%2C_potee_auvergnate.jpg",
  "Curry de Pois Chiches aux Épinards":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Chana_masala.jpg/960px-Chana_masala.jpg",
  "Blanquette de veau":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Blanquette_de_veau_%C3%A0_l%27ancienne_04.jpg/960px-Blanquette_de_veau_%C3%A0_l%27ancienne_04.jpg",
  "Coq au vin":
    "https://upload.wikimedia.org/wikipedia/commons/3/30/Coq_au_vin_rouge.jpg",
  "Cassoulet de Castelnaudary":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Cassoulet.cuit.jpg/960px-Cassoulet.cuit.jpg",
  "Hachis parmentier":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Hachis_parmentier_01.jpg/960px-Hachis_parmentier_01.jpg",
  "Lasagnes à la bolognaise":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Lasagne_-_stonesoup.jpg/960px-Lasagne_-_stonesoup.jpg",
  "Risotto aux champignons":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Flickr_-_cyclonebill_-_Risotto_med_citron_og_gr%C3%B8nne_b%C3%B8nner.jpg/960px-Flickr_-_cyclonebill_-_Risotto_med_citron_og_gr%C3%B8nne_b%C3%B8nner.jpg",
  "Paella valencienne":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Paella_amb_caragols_a_un_restaurant_de_la_Patacona%2C_Alboraia.jpg/960px-Paella_amb_caragols_a_un_restaurant_de_la_Patacona%2C_Alboraia.jpg",
  "Couscous aux légumes":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Moroccan_cuscus%2C_from_Casablanca%2C_September_2018.jpg/960px-Moroccan_cuscus%2C_from_Casablanca%2C_September_2018.jpg",
  "Tajine de poulet au citron confit":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Tajine_008.JPG/960px-Tajine_008.JPG",
  "Moules marinières":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Normandy_%2710-_Saint-Vaast-la-Hougue_%284826863803%29.jpg/960px-Normandy_%2710-_Saint-Vaast-la-Hougue_%284826863803%29.jpg",
  "Pad thaï aux crevettes":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Phat_Thai_kung_Chang_Khien_street_stall.jpg/960px-Phat_Thai_kung_Chang_Khien_street_stall.jpg",
  "Pizza margherita":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg/960px-Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg",
  "Spaghetti alla carbonara":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg",
  "Chili con carne":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Bowl_of_chili.jpg/960px-Bowl_of_chili.jpg",
  Moussaka:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Mousakas.jpg/960px-Mousakas.jpg",
  "Galettes bretonnes complètes":
    "https://upload.wikimedia.org/wikipedia/commons/d/db/Galette_Auray.jpg",
  "Poulet rôti aux herbes":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Max%27s_Roasted_Chicken_-_Evan_Swigart.jpg/960px-Max%27s_Roasted_Chicken_-_Evan_Swigart.jpg",
  "Gaspacho andalou":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Gaspacho.jpg/960px-Gaspacho.jpg",
  "Œufs mimosa":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/%C5%92ufs_mimosa_3.jpg/960px-%C5%92ufs_mimosa_3.jpg",
  "Velouté de potiron":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Pumpkin_Cream_Soup.jpg/960px-Pumpkin_Cream_Soup.jpg",
  "Carpaccio de bœuf":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Carpaccio_002.jpg/960px-Carpaccio_002.jpg",
  "Salade César":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Ceasar_salad_%286814864465%29.jpg/960px-Ceasar_salad_%286814864465%29.jpg",
  "Gougères au comté":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Petites_goug%C3%A8res_ap%C3%A9ritif.jpg/960px-Petites_goug%C3%A8res_ap%C3%A9ritif.jpg",
  Guacamole:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/El_tango_guacamole.jpg/960px-El_tango_guacamole.jpg",
  Falafels:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Falafels_2.jpg/960px-Falafels_2.jpg",
  "Bruschetta tomate basilic":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/2014_Bruschetta_The_Larder_Chiang_Mai.jpg/960px-2014_Bruschetta_The_Larder_Chiang_Mai.jpg",
  "Purée de pommes de terre":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Sous_vide_mashed_potatoes.jpg/960px-Sous_vide_mashed_potatoes.jpg",
  "Tian de légumes":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Tian_d%27aubergine.jpg/960px-Tian_d%27aubergine.jpg",
  "Frites maison":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Fries_2.jpg/960px-Fries_2.jpg",
  "Mousse au chocolat":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Lafare_-_Bistrot_de_Pays_6.jpg/960px-Lafare_-_Bistrot_de_Pays_6.jpg",
  "Île flottante":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Ujuvad_saarekesed.jpg/960px-Ujuvad_saarekesed.jpg",
  "Clafoutis aux cerises":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Clafoutis2.jpg/960px-Clafoutis2.jpg",
  Tiramisu:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Tiramisu_-_Raffaele_Diomede.jpg/960px-Tiramisu_-_Raffaele_Diomede.jpg",
  Profiteroles:
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Profiterole_choc.jpg/960px-Profiterole_choc.jpg",
  "Tarte au citron meringuée":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Lemon_tart_-_star5112.jpg/960px-Lemon_tart_-_star5112.jpg",
  "Fondant au chocolat":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Moelleux_chocolat.jpg/960px-Moelleux_chocolat.jpg",
  "Crêpes sucrées":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Crepes_dsc07085.jpg/960px-Crepes_dsc07085.jpg",
  "Cookies aux pépites de chocolat":
    "https://upload.wikimedia.org/wikipedia/commons/b/b4/Choco_chip_cookie.png",
  "Financiers aux amandes":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Financiers_aux_amandes.JPG/960px-Financiers_aux_amandes.JPG",
  "Gaufres de Bruxelles":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Waffle_DSC00575.jpg/960px-Waffle_DSC00575.jpg",
  "Chocolat chaud à l'ancienne":
    "https://upload.wikimedia.org/wikipedia/commons/b/be/Hahndorf_Hot_Chocolate.jpg",
  "Thé glacé à la pêche":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Th%C3%A9_glac%C3%A9_aux_fruits.jpg/960px-Th%C3%A9_glac%C3%A9_aux_fruits.jpg",
  "Mayonnaise maison":
    "https://upload.wikimedia.org/wikipedia/commons/c/c3/Les_ingr%C3%A9dients_d%27une_mayonnaise.jpg",
  "Pesto à la génoise":
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/BasilPesto.JPG/960px-BasilPesto.JPG"
}

// Wikimedia only serves a few widths. Small originals have no thumbnail.
export function getPhotos(title: string) {
  const url = PHOTOS[title]
  if (!url) return {}
  const resize = (width: number) => url.replace("/960px-", `/${width}px-`)
  return {
    imageUrl: url,
    imageMediumUrl: resize(500),
    imageThumbnailUrl: resize(330)
  }
}
