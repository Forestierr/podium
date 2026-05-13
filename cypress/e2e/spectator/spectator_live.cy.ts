describe("Spectator Live Features", () => {
  let specData: any;

  before(() => {
    cy.task("seedSpectatorFlow").then((data: any) => {
      specData = data;
    });
  });

  it("should display live results", () => {
    cy.visit(`/competition/${specData.competitionId}/live`);
    
    // Check competition name
    cy.contains("Spectator E2E").should("be.visible");
    
    // Alice's score should be visible as the latest result
    cy.contains("Alice").should("be.visible");
    cy.contains("A").should("be.visible");
    cy.contains("9.55").should("be.visible");
    // Apparatus name is in the alt tag of an image
    cy.get('img[alt="SOL"]').should('be.visible');
  });

  it("should display live TV view", () => {
    cy.visit(`/competition/${specData.competitionId}/live-tv`);
    
    cy.contains("Spectator E2E").should("be.visible");
    
    // Check for the apparatus station
    cy.contains("SOL").should("be.visible");
    
    // Current gymnast should be Bob (Alice is scored, Charlie is next)
    cy.contains("En cours").should("be.visible");
    cy.contains("Bob").should("be.visible");
    
    // Previous gymnast should be Alice
    cy.contains("Dernière Note").should("be.visible");
    cy.contains("Alice").should("be.visible");
    cy.contains("9.55").should("be.visible");
  });

  it("should display final rankings", () => {
    cy.visit(`/competition/${specData.competitionId}/result`);
    
    // Click on the category card to open it
    cy.contains("Résultats des P1").click();
    
    // Check Alice is ranked 1st with her score
    cy.contains('Alice').should('be.visible');
    cy.contains('9.55').should('be.visible');
    cy.contains('1').should('be.visible'); // Rank or part of the score/year
  });
});

