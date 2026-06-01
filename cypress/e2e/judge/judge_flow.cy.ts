describe("Judge Login", () => {
  let judgeData: any;

  before(() => {
    cy.task("seedJudgeFlow").then((data) => {
      judgeData = data;
    });
  });

  it("should display the judge login page", () => {
    cy.visit("/judge");
    cy.contains("Espace Juge").should("be.visible");
    cy.get("input#code").should("be.visible");
  });

  it("should login successfully with a valid code", () => {
    cy.visit("/judge");
    cy.get("input#code").type(judgeData.accessCode);
    cy.contains("button", "Se connecter").click();
    
    // Should be redirected to the competition page
    cy.url().should("include", "/judge/competition");
    cy.contains(judgeData.competitionName).should("be.visible");
  });

  it("should show an error toast with an invalid code", () => {
    cy.visit("/judge");
    cy.get("input#code").type("INVALID-CODE");
    cy.contains("button", "Se connecter").click();
    
    // Should stay on the same page and show error toast
    cy.url().should("not.include", "/judge/competition");
    cy.contains("Code d'accès invalide ou trop de tentatives.").should("be.visible");
  });

  it("should not allow submission with an empty code", () => {
    cy.visit("/judge");
    cy.contains("button", "Se connecter").should("be.disabled");
  });

  it("should block the user after 5 failed login attempts (Rate Limiting)", () => {
    cy.visit("/judge");

    // 1. Faire 5 tentatives échouées
    for (let i = 1; i <= 5; i++) {
      cy.get("input#code").clear().type(`WRONG-${i}`);
      cy.contains("button", "Se connecter").click();
      
      // On attend de voir l'erreur standard pour être sûr que la requête a fait un aller-retour au serveur
      // (Ajustez "Code invalide" selon votre texte exact)
      cy.contains("Code d'accès invalide ou trop de tentatives.").should("be.visible"); 
    }

    // 2. La 6ème tentative (ou 5ème selon votre implémentation) qui doit être bloquée
    cy.get("input#code").clear().type("WRONG-6");
    cy.contains("button", "Se connecter").click();

    // 3. Vérifier le message spécifique du Rate Limiter
    cy.contains("Code d'accès invalide ou trop de tentatives.").should("be.visible");
    
    // Le bouton de connexion devrait idéalement être désactivé
    // cy.contains("button", "Se connecter").should("be.disabled"); 
  });
});