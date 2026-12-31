import { defineConfig } from "cypress"

// The address of the site comes from cypress/run.sh
export default defineConfig({
  allowCypressEnv: false,
  e2e: {
    supportFile: false,
    viewportWidth: 1280,
    viewportHeight: 800,
    // Else Cypress removes the policy of the site, and what it blocks would go unseen
    experimentalCspAllowList: ["default-src", "form-action"]
  }
})
