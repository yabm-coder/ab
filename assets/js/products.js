/* Single source of truth for product data — prices/names stay
   consistent across homepage, product pages, and cart. */
const PRODUCTS = {
  huidolie: {
    id: "huidolie",
    name: "Pure Rozen Huidolie",
    size: "50 ml",
    price: 39.99,
    image: "assets/images/product-huidolie.png",
    url: "product-rozen-huidolie.html",
    tagline: "100% natuurlijke regenererende verzorging",
    description:
      "Een rijke, snel intrekkende olie die de huid zacht en soepel maakt. Samengesteld met puur rozenoliegehalte, geïnspireerd op de rozenvallei van Marokko.",
    details: {
      "Gebruik": "Breng 2 à 3 druppels aan op een gereinigd gezicht, ochtend en/of avond. Zacht inkloppen tot volledig opgenomen.",
      "Ingrediënten": "100% natuurlijke basis met puur rozenoliegehalte. Vrij van synthetische parfum, parabenen en minerale olie.",
      "Herkomst": "Geïnspireerd door de rozenvelden van Marokko, met zorg samengesteld voor dagelijks gebruik.",
    },
  },
  rozenwater: {
    id: "rozenwater",
    name: "Pure Rozenwater Spray",
    size: "100 ml",
    price: 24.99,
    image: "assets/images/product-rozenwater.png",
    url: "product-rozenwater-spray.html",
    tagline: "Hydraterende face mist, 100% natuurlijk",
    description:
      "Een verfrissende rozenwater mist die de huid instant verkoelt en hydrateert. Ideaal als toner, verfrisser overdag of setting mist na make-up.",
    details: {
      "Gebruik": "Spray op een gereinigd gezicht of over make-up voor een verfrissend effect, zo vaak als gewenst.",
      "Ingrediënten": "100% natuurlijk rozenwater, gedistilleerd uit de Marokkaanse rozenvallei.",
      "Herkomst": "100% natuurlijk uit het Atlas Mapoûna-gebied in Marokko.",
    },
  },
};

const PRODUCT_LIST = Object.values(PRODUCTS);

function formatPrice(value) {
  return "€ " + value.toFixed(2).replace(".", ",");
}
