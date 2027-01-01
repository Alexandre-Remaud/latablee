const EMAIL = "carole@example.com"
const PASSWORD = "Motdepasse-1"
const PHOTO = {
  fileName: "tarte.png",
  contents: Cypress.Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  )
}

const recipePhoto = () =>
  cy
    .get('main img[alt="Tarte aux pommes"]')
    .should("be.visible")
    .and(($image) => {
      expect(($image[0] as HTMLImageElement).naturalWidth).to.be.greaterThan(0)
    })

it("follows Carole from her account to her first recipe", () => {
  cy.visit("/register")
  cy.get("#name").type("Carole")
  cy.get("#email").type(EMAIL)
  cy.get("#password").type(PASSWORD)
  cy.contains("button", "Créer un compte").click()
  cy.contains("Compte créé avec succès")

  cy.visit("/recipes/add")
  cy.get("#title").type("Tarte aux pommes")
  cy.get("#description").type("Celle du dimanche")
  cy.get("input[type=file]").selectFile(PHOTO, { force: true })
  cy.contains("Image uploadée")
  cy.get('[aria-label="Nom de l\'ingrédient 1"]').type("Pomme")
  cy.get('[aria-label="Quantité de l\'ingrédient 1"]').clear().type("4")
  cy.get('[aria-label="Instruction de l\'étape 1"]').type("Éplucher")
  cy.contains("button", "Enregistrer la recette").click()
  cy.contains("Recette créée avec succès")

  cy.visit("/recipes")
  recipePhoto().click()
  cy.contains("h1", "Tarte aux pommes")
  recipePhoto()

  cy.contains(".more-menu summary", "Plus").click()
  cy.get('[aria-label="Télécharger la recette en PDF"]').click()
  cy.readFile(
    "cypress/downloads/recette-tarte-aux-pommes.pdf",
    "latin1"
  ).should("match", /\/Subtype \/Image/)

  // The page has the same address as in the API
  cy.reload()
  cy.contains("Éplucher")
  cy.title().should("eq", "Tarte aux pommes — La tablée")
})

it("gives the recipe to the search engines", () => {
  cy.request("/robots.txt").its("body").should("contain", "/sitemap.xml")
  cy.request("/sitemap.xml").then(({ body }) => {
    const [url] = /https:[^<]*\/recipes\/\w+/.exec(body as string) ?? []
    expect(url).to.be.a("string")
    cy.request(url!).then((page) => {
      const html = new DOMParser().parseFromString(page.body, "text/html")
      const canonical = html.querySelector('link[rel="canonical"]')
      expect(canonical?.getAttribute("href")).to.equal(url)
      const data = html.querySelector('script[type="application/ld+json"]')
      expect(JSON.parse(data!.textContent!)).to.deep.include({
        "@type": "Recipe",
        name: "Tarte aux pommes",
        author: { "@type": "Person", name: "Carole" },
        recipeIngredient: ["4 g Pomme"]
      })
    })
  })
  cy.request({
    url: "/recipes/507f1f77bcf86cd799439011",
    failOnStatusCode: false
  })
    .its("status")
    .should("eq", 404)
})

it("renews an expired session, and logs in again", () => {
  cy.visit("/login")
  cy.get("#email").type(EMAIL)
  cy.get("#password").type(PASSWORD)
  cy.contains("button", "Se connecter").click()
  cy.location("pathname").should("eq", "/")

  cy.clearCookie("access_token")
  cy.visit("/profile")
  cy.contains(EMAIL)
  cy.getCookie("access_token").should("exist")
})

it("refuses a change sent by another site", () => {
  cy.request({
    method: "POST",
    url: "/api/auth/logout",
    headers: { origin: "https://example.com" },
    failOnStatusCode: false
  })
    .its("status")
    .should("eq", 403)
})
