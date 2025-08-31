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
      cy.contains("#login-button", "Connexion")
    });

    it("should display an auth wall", () => {
      // Test cases
      cy.visit("/admin/competitions");
    });
  });

  context("when logged in as admin", () => {
    // Run before each test in this context to setup our authenticated session
    beforeEach(() => {
      cy.login({ _id: adminUser._id, name: adminUser.name, email: adminUser.email });
      cy.visit("/");
    });

    it("should be authenticated", () => {
      // Test cases
    });


  })
})


// describe('template spec', () => {
//   it('passes', () => {
//     cy.visit('/');
//   })
// })
