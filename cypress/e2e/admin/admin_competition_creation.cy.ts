describe("Admin Competition Management", () => {
  let adminUser: { _id: string; name: string; email: string };

  before(() => {
    // Seed an admin user for the tests
    cy.task("seedUser", { 
      email: "admin-e2e-creation@test.com", 
      name: "Admin E2E Creation", 
      role: "admin" 
    }).then((user) => {
      adminUser = user as { _id: string; name: string; email: string };
    });
  });

  beforeEach(() => {
    // Authentication via custom command that sets the session cookie
    const jwtPayload = {
      id: adminUser._id,
      sub: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      role: "admin",
    };
    cy.login(jwtPayload);
  });

  it("should create a new competition successfully", () => {
    const suffix = Math.floor(Math.random() * 10000);
    const compName = `E2E ${suffix}`;
    const location = "Lausanne - Salle Test E2E";
    
    cy.log(`Creating competition: ${compName}`);

    // 1. Navigate to competitions list
    cy.visit("/admin/competitions");
    cy.contains("button", "Nouvelle compétition").click();

    // 2. Verify we are on the creation page
    cy.url().should("include", "/admin/competitions/new");
    cy.contains("Créer une nouvelle compétition").should("be.visible");

    // 3. Fill the form
    cy.get("input#name").clear().type(compName).should("have.value", compName);
    cy.get("input#location").clear().type(location).should("have.value", location);
    cy.get("input#startDate").type("2026-06-01");
    cy.get("input#endDate").type("2026-06-02");

    // Select Region (Radix UI Select)
    cy.contains("label", "Région").parent().find("button").click();
    cy.get('[role="option"]').contains("Sud").click();

    // Select Type (Radix UI Select)
    cy.contains("label", "Type").parent().find("button").click();
    cy.get('[role="option"]').contains("Master 1").click();

    // 4. Submit the form
    cy.contains("button", "Créer").click();

    // 5. Verify redirection and that the new competition is in the list
    cy.url().should("include", "/admin/competitions");
    cy.contains(compName, { timeout: 10000 }).should("be.visible");
    cy.contains(location).should("be.visible");
    
    // Check that the type badge is correct
    cy.contains(compName)
      .parents('.group')
      .contains('master1')
      .should('be.visible');
  });

  it("should be able to delete a competition", () => {
    const compToDelete = `Delete Me ${Date.now()}`;
    
    // Create one first via UI to ensure we have something to delete
    cy.visit("/admin/competitions/new");
    cy.get("input#name").type(compToDelete);
    cy.get("input#location").type("Delete Location");
    cy.get("input#startDate").type("2026-07-01");
    cy.get("input#endDate").type("2026-07-02");
    cy.contains("label", "Région").parent().find("button").click();
    cy.get('[role="option"]').contains("Nord").click();
    cy.contains("label", "Type").parent().find("button").click();
    cy.get('[role="option"]').contains("Master 2").click();
    cy.contains("button", "Créer").click();

    cy.contains(compToDelete, { timeout: 10000 }).should("be.visible");

    // Click delete on the card
    // The delete button is hidden by default and shown on hover in CSS, 
    // but Cypress can click it if we find it.
    cy.contains(compToDelete)
      .parents('.group')
      .find('button.text-destructive')
      .click({ force: true }); // force true because it might be technically "hidden" until hover

    // Confirm the dialog
    cy.on('window:confirm', () => true);

    // Verify it's gone
    cy.contains(compToDelete).should('not.exist');
  });
});
