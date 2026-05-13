describe("Judge Automatic Rotation", () => {
  let rotationData: any;

  before(() => {
    // Seed: 2 Judges (SOL, RE), 2 Groups (GA: G1, G2; GB: G3, G4)
    cy.task("seedRotationFlow").then((data: any) => {
      rotationData = data;
    });
  });

  beforeEach(() => {
    // Login as Judge SOL
    cy.visit("/judge");
    cy.get("input#code").type(rotationData?.codeSOL || "CODE-SOL");
    cy.contains("button", "Se connecter").click();
    
    cy.url({ timeout: 10000 }).should("include", "/judge/competition");
    cy.contains("Engin: SOL").should("be.visible");
  });

  it("should rotate automatically only when ALL turnus are complete", () => {
    // 1. Judge SOL scores G1
    cy.contains("button.p-5", "G1").click();
    cy.get("input#score1").clear().type("9.0");
    cy.get("input#score2").clear().type("9.2");
    cy.contains("button", "Valider & Suivant").click();

    // 2. Judge SOL scores G2 (Last of Group A)
    cy.get("h4").should("contain", "Notation - G2");
    cy.get("input#score1").clear().type("8.5");
    cy.get("input#score2").clear().type("8.7");
    cy.contains("button", "Valider & Suivant").click();

    // 3. Verify NO rotation yet (because Judge RE is still working)
    // The UI should show "Sélectionnez un gymnaste" or "Fin de la liste" 
    // but the apparatus should still be SOL and the list should still show G1/G2
    cy.contains("Sélectionnez un gymnaste").should("be.visible");
    cy.get("button.p-5").should("have.length", 2);
    cy.get("button.p-5").eq(0).should("contain", "G1");
    cy.contains("Engin: SOL").should("be.visible");

    // 4. Simulate Judge RE completing Group B at station RE
    cy.task("completePanelScores", { 
      panelId: rotationData.pRE, 
      gymnastIds: [rotationData.g3, rotationData.g4] 
    });

    // 5. CRITICAL: Verify automatic rotation on J-SOL's screen
    // Once J-RE is done, the Turnus advances.
    // Station SOL now receives Group B (G3, G4).
    // Rotation logic: G3 was first, now becomes last -> [G4, G3]
    
    cy.get("button.p-5", { timeout: 15000 }).should("have.length", 2);
    cy.get("button.p-5").eq(0).should("contain", "G4");
    cy.get("button.p-5").eq(1).should("contain", "G3");

    // Verify J-SOL is still at station SOL
    cy.contains("Engin: SOL").should("be.visible");

    // Verify G4 is active automatically
    cy.get("h4").should("contain", "Notation - G4");
  });
});
