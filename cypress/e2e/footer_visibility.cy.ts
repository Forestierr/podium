describe("Footer Visibility", () => {
  const adminUser = {
    sub: "user_admin",
    name: "Admin User",
    email: "admin@test.com",
    role: "admin",
  };

  const judgeUser = {
    sub: "user_judge",
    name: "Judge User",
    email: "judge@test.com",
    role: "judge",
  };

  it("should show Espace Admin for admin users", () => {
    cy.login(adminUser);
    cy.visit("/");
    cy.get("footer").contains("Espace Admin").should("be.visible");
    cy.get("footer").contains("Déconnexion").should("be.visible");
  });

  it("should NOT show Espace Admin for judge users", () => {
    cy.login(judgeUser);
    cy.visit("/");
    cy.get("footer").contains("Espace Admin").should("not.exist");
    cy.get("footer").contains("Déconnexion").should("be.visible");
  });

  it("should NOT show Espace Admin for unauthenticated users", () => {
    cy.visit("/");
    cy.get("footer").contains("Espace Admin").should("not.exist");
    cy.get("footer").contains("Connexion").should("be.visible");
  });
});
