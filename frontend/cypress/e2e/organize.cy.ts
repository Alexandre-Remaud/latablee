const COOK = "sophie@example.com"
const SECRET = "Motdepasse-1"

const recipe = (title: string, ingredient: string) => ({
  title,
  description: "Pour les tests",
  servings: 2,
  ingredients: [
    { name: "Farine", quantity: 100, unit: "g" },
    { name: ingredient, quantity: 1, unit: "pcs" }
  ],
  steps: [{ order: 1, instruction: "Mélanger" }]
})

const ids: Record<string, string> = {}

before(() => {
  cy.request("POST", "/api/auth/register", {
    name: "Sophie",
    email: COOK,
    password: SECRET
  })
  for (const [title, ingredient] of [
    ["Quiche", "Œuf"],
    ["Soupe", "Poireau"]
  ]) {
    cy.request("POST", "/api/recipes", recipe(title, ingredient)).then(
      ({ body }) => {
        ids[title] = body._id
      }
    )
  }
})

beforeEach(() => {
  cy.request("POST", "/api/auth/login", { email: COOK, password: SECRET })
})

it("keeps the order of a collection", () => {
  cy.visit("/collections/mine")
  cy.contains("button", "Nouvelle collection").click()
  cy.get('[placeholder="Nom de la collection"]').type("Dimanche")
  cy.contains("button", "Créer").click()
  cy.contains("main a", "Dimanche").click()

  for (const title of ["Quiche", "Soupe"]) {
    cy.contains("button", "Ajouter une recette").click()
    cy.get('[role="dialog"] [type="search"]').type(title)
    cy.contains('[role="dialog"] button', title).click()
    cy.get(`[aria-label="Retirer ${title} de la collection"]`)
  }
  cy.get('[aria-label="Avancer Soupe"]').click()
  cy.get('[aria-label="Avancer Soupe"]').should("be.disabled")

  cy.reload()
  cy.get('main [aria-label^="Retirer"]')
    .first()
    .should("have.attr", "aria-label", "Retirer Soupe de la collection")

  cy.contains("button", "Rendre publique").click()
  cy.contains("button", "Rendre privée")
  cy.clearCookies()
  cy.visit("/collections")
  cy.contains("main a", "Dimanche").click()
  cy.contains("main", "Soupe")
})

it("adds a recipe to a shopping list without unchecking the rest", () => {
  cy.request("POST", "/api/shopping-lists", {
    name: "Courses",
    recipeIds: [ids.Quiche]
  }).then(({ body }) => {
    cy.visit(`/shopping-lists/${body._id}`)
  })
  cy.contains("label", "Œuf").click()
  cy.contains("1/2 articles cochés")

  cy.visit(`/recipes/${ids.Soupe}`)
  cy.get('[aria-label="Ajouter à une liste de courses"]').click()
  cy.contains('[role="dialog"] button', "Courses").click()
  cy.contains("Ajouté à Courses")

  cy.visit("/shopping-lists")
  cy.contains("main a", "Courses").click()
  cy.contains("1/3 articles cochés")
  cy.contains("200 g")
})

it("shows the title of a recipe in the preview of its link", () => {
  cy.request(`/recipes/${ids.Quiche}`)
    .its("body")
    .should("contain", '<meta property="og:title" content="Quiche" />')
})
