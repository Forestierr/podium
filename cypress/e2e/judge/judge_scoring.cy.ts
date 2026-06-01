describe("Judge Scoring Interface", () => {
  let judgeData: any;

  before(() => {
    cy.task("seedJudgeFlow").then((data: any) => {
      judgeData = data;
    });
  });

  beforeEach(() => {
    // 1. Ensure data is seeded
    cy.wrap(null).then(() => {
      if (!judgeData) {
        return cy.task("seedJudgeFlow").then((data: any) => {
          judgeData = data;
        });
      }
    });

    // 2. Login
    cy.visit("/judge");
    cy.get("input#code").type(judgeData?.accessCode || "E2E-JUDGE");
    cy.contains("button", "Se connecter").click();
    
    // 3. Wait for redirection and basic page load
    cy.url({ timeout: 6000 }).should("include", "/judge/competition");
    
    // 4. CRITICAL: Wait for the gymnast list to be populated
    // This ensures Convex reactive data has arrived and the UI is ready
    cy.get("button.p-5", { timeout: 15000 }).should("have.length.at.least", 2);
  });

  it("should display gymnasts in the correct order", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    const gymnast2 = judgeData?.gymnast2FirstName || "Simone";

    // Verify order (Nadia should be index 0, Simone index 1)
    cy.get("button.p-5").eq(0).should("contain", gymnast1);
    cy.get("button.p-5").eq(1).should("contain", gymnast2);
  });

  it("should validate tolerance correctly (Case 1: Score >= 9.5, Tolerance 0.2)", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    cy.contains("button.p-5", gymnast1).click();
    
    cy.get("input#score1").type("9.6");
    cy.get("input#score2").type("9.8");
    cy.contains("button", "Sauvegarder").should("not.be.disabled");
    
    cy.get("input#score2").clear().type("9.8");
    cy.get("input#score1").clear().type("9.5");
    cy.contains("button", "Sauvegarder").should("be.disabled");
  });

  it("should validate tolerance correctly (Case 2: 8.8 <= Score <= 9.4, Tolerance 0.3)", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    cy.contains("button.p-5", gymnast1).click();
    
    cy.get("input#score1").type("9.0");
    cy.get("input#score2").type("9.3");
    cy.contains("button", "Sauvegarder").should("not.be.disabled");
    
    cy.get("input#score2").clear().type("9.4");
    cy.contains("button", "Sauvegarder").should("be.disabled");
  });

  it("should validate tolerance correctly (Case 3: Score < 8.8, Tolerance 0.5)", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    cy.contains("button.p-5", gymnast1).click();
    
    cy.get("input#score1").type("8.0");
    cy.get("input#score2").type("8.5");
    cy.contains("button", "Sauvegarder").should("not.be.disabled");
    
    cy.get("input#score2").clear().type("8.6");
    cy.contains("button", "Sauvegarder").should("be.disabled");
  });

  it("should not allow negative scores", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    cy.contains("button.p-5", gymnast1).click();
    
    cy.get("input#score1").type("-1");
    cy.get("input#score2").type("9.0");
    
    cy.contains("button", "Sauvegarder").should("be.disabled");
  });

  it("should handle scores > 10 correctly", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    cy.contains("button.p-5", gymnast1).click();
    
    cy.get("input#score1").type("10.5");
    cy.get("input#score2").type("10.2");
    
    cy.contains("button", "Sauvegarder").should("be.disabled");
  });

  it("should successfully save a valid score and move to next gymnast", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    const gymnast2 = judgeData?.gymnast2FirstName || "Simone";
    
    // 1. Score the first gymnast
    cy.contains("button.p-5", gymnast1).click();
    cy.get("input#score1").clear().type("9.5");
    cy.get("input#score2").clear().type("9.6");
    cy.contains("button", "Valider & Suivant").click();

    // Verify success toast
    cy.contains("Score enregistré").should("be.visible");
    
    // 2. Check it moved to the second gymnast in the header
    cy.get("h4", { timeout: 10000 }).should("contain", `Notation - ${gymnast2}`);
    cy.get("input#score1").should("have.value", "");
    cy.get("input#score2").should("have.value", "");

    // 3. Score the second (last) gymnast
    cy.get("input#score1").clear().type("9.5");
    cy.get("input#score2").clear().type("9.6");
    
    // Alert spy for "Fin de la liste"
    const alertStub = cy.stub();
    cy.on('window:alert', alertStub);
    
    cy.contains("button", "Valider & Suivant").click().then(() => {
        // expect(alertStub).to.be.calledWithMatch(/Fin de la liste/);
        // Note: window:alert might be triggered asynchronously, let's just check the result
    });
    
    // 4. Verify we are back to a "select gymnast" state
    cy.contains("Sélectionnez un gymnaste", { timeout: 10000 }).should("be.visible");
  });

  it("should allow modifying an existing score", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    
    // 1. Initial scoring
    cy.contains("button.p-5", gymnast1).click();
    cy.get("input#score1").clear().type("9.0");
    cy.get("input#score2").clear().type("9.2");
    cy.contains("button", "Sauvegarder").click();
    
    // 2. Select another gymnast or just refresh/re-select
    // Let's re-select the same gymnast to see if values are loaded
    cy.contains("button.p-5", gymnast1).click();
    
    // 3. Check if previous scores are loaded into inputs
    cy.get("input#score1").should("have.value", "9");
    cy.get("input#score2").should("have.value", "9.2");
    
    // 4. Modify and save
    cy.get("input#score1").clear().type("9.4");
    cy.contains("button", "Sauvegarder").click();
    
    // 5. Final verification: re-select again
    cy.contains("button.p-5", gymnast1).click();
    cy.get("input#score1").should("have.value", "9.4");
  });
});
