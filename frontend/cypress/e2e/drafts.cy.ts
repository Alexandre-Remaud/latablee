const DRAFT_PASSWORD = "Motdepasse-1"

const register = (name: string) =>
  cy.request("POST", "/api/auth/register", {
    name,
    email: `${name.toLowerCase()}@example.com`,
    password: DRAFT_PASSWORD
  })

it("keeps a draft for its author until it is published", () => {
  register("Lucie")
  cy.visit("/recipes/add")
  cy.get("#title").type("Gratin secret")
  cy.contains("button", "Enregistrer le brouillon").click()
  cy.contains("Vous seul pouvez voir cette recette")

  cy.contains("button", "Publier").click()
  cy.contains("Pour publier la recette, ajoutez une description")

  cy.location("pathname").then((path) => {
    cy.request("/api/recipes?search=Gratin").its("body.total").should("eq", 0)
    cy.request(path).its("body").should("not.contain", "Gratin secret")
    cy.request("/sitemap.xml").its("body").should("not.contain", path)

    // Also with an expired session
    cy.clearCookie("access_token")
    cy.visit(path)
    cy.contains("h1", "Gratin secret")

    cy.clearCookies()
    register("Marc")
    cy.request({ url: `/api${path}`, failOnStatusCode: false })
      .its("status")
      .should("eq", 404)
  })

  cy.clearCookies()
  cy.request("POST", "/api/auth/login", {
    email: "lucie@example.com",
    password: DRAFT_PASSWORD
  })
  cy.visit("/profile")
  cy.contains("button", "Mes brouillons (1)").click()
  cy.contains("main a", "Gratin secret").click()
  cy.contains("a", "Modifier").click()
  cy.get("#description").type("Plus si secret")
  cy.get('[aria-label="Nom de l\'ingrédient 1"]').type("Courge")
  cy.get('[aria-label="Instruction de l\'étape 1"]').type("Cuire")
  cy.contains("button", "Publier la recette").click()
  cy.contains("Recette publiée")
  cy.contains("Vous seul pouvez voir").should("not.exist")

  cy.request("/api/recipes?search=Gratin").its("body.total").should("eq", 1)
})
