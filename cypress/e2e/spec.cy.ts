describe("Admin Dashboard", () => {
  let adminUser: { _id: string; name: string; email: string };
  before(() => {
    cy.task("seedUser", { email: "e2e@e2e.com", name: "e2e", role: "admin" }).then((user) => {
      adminUser = user as { _id: string; name: string; email: string };
    });
  });

  context("when not logged in", () => {
    beforeEach(() => {
      cy.visit("/");
      // The login button is now in the footer, so we might need to scroll or just check its existence
      cy.get("#login-button").should("contain", "Connexion");
    });

    it("should redirect to home when accessing admin page unauthenticated", () => {
      cy.visit("/admin/competitions");
      cy.url().should("eq", Cypress.config().baseUrl + "/");
    });
  });

  context("when logged in as admin", () => {
    // Run before each test in this context to setup our authenticated session
    beforeEach(() => {
      const jwtPayload = {
        sub: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: "admin",
      };
      
      cy.login(jwtPayload);
      cy.visit("/");
    });

    it("should show the admin link in the footer when authenticated", () => {
      cy.get("footer").contains("Espace Admin").should("be.visible");
    });

    it("should allow access to admin competitions page", () => {
      cy.visit("/admin/competitions");
      cy.url().should("include", "/admin/competitions");
      cy.contains("Compétitions").should("be.visible");
    });
  });
});