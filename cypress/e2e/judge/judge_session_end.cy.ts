describe("Judge Session End Flow", () => {
  let judgeData: any;

  before(() => {
    cy.task("seedSessionEndFlow").then((data: any) => {
      judgeData = data;
    });
  });

  beforeEach(() => {
    // Login
    cy.visit("/judge");
    cy.get("input#code").type(judgeData?.code || "END-CODE");
    cy.contains("button", "Se connecter").click();
    
    cy.url({ timeout: 10000 }).should("include", "/judge/competition");
    cy.get("button.p-5", { timeout: 15000 }).should("have.length.at.least", 2);
  });

  it("should show the finished page after scoring all gymnasts and allow reviewing", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    const gymnast2 = judgeData?.gymnast2FirstName || "Simone";

    // 1. Score the first gymnast
    cy.contains("button.p-5", gymnast1).click();
    cy.get("input#score1").clear().type("9.5");
    cy.get("input#score2").clear().type("9.5");
    cy.contains("button", "Valider & Suivant").click();

    // 2. Score the last gymnast
    cy.get("h4").should("contain", `Notation - ${gymnast2}`);
    cy.get("input#score1").clear().type("9.8");
    cy.get("input#score2").clear().type("9.8");
    
    // Stub alert "Fin de la liste"
    cy.on('window:alert', cy.stub().as('alertStub'));
    
    cy.contains("button", "Valider & Suivant").click();

    // 3. Verify automatic Finished Page appearance
    cy.contains("Travail terminé !", { timeout: 10000 }).should("be.visible");
    cy.contains("Toutes les notes pour cet engin ont été saisies avec succès").should("be.visible");
    cy.get('svg.text-yellow-500').should('be.visible'); // Trophy icon

    // 4. Test "Réviser les notes" button
    cy.contains("button", "Réviser les notes").click();

    // 5. Verify return to scoring interface
    cy.contains("Ordre de passage").should("be.visible");
    cy.contains("Sélectionnez un gymnaste").should("be.visible");
    
    // Check that both gymnasts are marked as scored (check icons)
    cy.get("button.p-5").find('svg.text-green-600').should('have.length', 2);
    
    // Re-selecting a gymnast should show their score
    cy.contains("button.p-5", gymnast1).click();
    cy.get("input#score1").should("have.value", "9.5");
  });
});
