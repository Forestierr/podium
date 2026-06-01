describe("Admin Full Workflow Setup", () => {
  let baseData: any;

  // Seed base data: Admin, Judge, Club, Category
  before(() => {
    cy.task("seedFullWorkflowBase").then((data) => {
      baseData = data;
    });
  });

  beforeEach(() => {
    const jwtPayload = {
      id: baseData.admin._id,
      sub: baseData.admin._id,
      name: baseData.admin.name,
      email: baseData.admin.email,
      role: "admin",
    };
    cy.login(jwtPayload);
    cy.visit("/admin/competitions"); // Ensure we are on the admin page after session restoration
  });

  it("should perform a full competition setup from scratch", () => {
    const suffix = Math.floor(Math.random() * 10000);
    const compName = `Setup E2E ${suffix}`;
    const gymnastFirstName = `Gymnast ${suffix}`;
    const gymnastLastName = `Test`;

    // 1. Create Competition
    cy.visit("/admin/competitions");
    cy.contains("button", "Nouvelle compétition").click();
    cy.get("input#name").type(compName);
    cy.get("input#location").type("Lausanne Workflow");
    cy.get("input#startDate").type("2026-06-10");
    cy.get("input#endDate").type("2026-06-11");
    cy.contains("label", "Région").parent().find("button").click();
    cy.get('[role="option"]').contains("Sud").click();
    cy.contains("label", "Type").parent().find("button").click();
    cy.get('[role="option"]').contains("Master 1").click();
    cy.contains("button", "Créer").click();

    // Verify redirection and click the newly created competition card
    cy.url().should("include", "/admin/competitions");
    cy.contains('[data-slot="card"]', compName, { timeout: 10000 }).should("be.visible").click();

    // 2. Add Gymnast
    // Find the "Gymnastes" card and click its access link
    cy.contains('[data-slot="card"]', "Gymnastes").find('a').click();
    
    cy.contains("button", "Nouveau gymnaste").click();
    cy.get("input#firstName").type(gymnastFirstName);
    cy.get("input#lastName").type(gymnastLastName);
    cy.get("input#birthYear").clear().type("2015");

    // Select seeded Club (Radix Select)
    cy.contains("label", "Club").parent().find("button").click();
    cy.get('[role="option"]').contains("Full Workflow Club").click();

    // Select seeded Category (Radix Select)
    cy.contains("label", "Catégorie").parent().find("button").click();
    cy.get('[role="option"]').contains("Full Workflow Category").click();

    cy.contains("button", "Créer et ajouter").click();
    cy.contains(`${gymnastLastName} ${gymnastFirstName}`, { timeout: 15000 }).should("be.visible");

    // 3. Create Judge Panel & Turnus & Group
    // Go back to competition dashboard via sidebar/list
    cy.visit("/admin/competitions");
    cy.contains('[data-slot="card"]', compName).click();
    
    // Find the "Horaires" card and click its access link
    cy.contains('[data-slot="card"]', "Horaires").find('a').click();

    // A. Create Judge Panel
    cy.contains("button", "Créer un panel de juge").click();
    cy.contains("label", "Engin").parent().find("button").click();
    cy.get('[role="option"]').contains("SOL").click();
    
    // Select the seeded judge
    cy.contains("label", "Ajouter juges").parent().find("button").click();
    cy.get('[role="option"]').contains(baseData.judgeName).click();
    
    cy.contains("button", "Valider").click();
    cy.contains("SOL").should("be.visible");

    // B. Create Turnus
    cy.contains("button", "Créer un tournus").click();

    // Set Date
    cy.contains("label", "Date").parent().find('input[type="date"]').type("2026-06-10");

    // Set Times
    cy.contains("label", "Heure de début").parent().find('input[type="time"]').type("08:00");
    cy.contains("label", "Heure de fin").parent().find('input[type="time"]').type("10:00");

    // Set Side
    cy.contains("label", "Côté").parent().find("input").last().type("A");

    // Select the newly created panel
    cy.contains("label", "Assigner panels de juges").parent().find("button").click();
    cy.get('[role="option"]').contains("SOL").click();

    // Submit
    cy.contains("button", "Valider").click();
    cy.contains("08:00 à 10:00").should("be.visible");


    // C. Create Group
    cy.contains("button", "Créer un nouveau goupe").click();
    cy.contains("label", "Engin de départ").parent().find("button").click();
    cy.get('[role="option"]').contains("SOL").click();
    
    cy.contains("label", "Sélectionner un tournus").parent().find("button").click();
    cy.get('[role="option"]').contains("08:00 - 10:00").click();

    // Select the gymnast
    cy.get("input[placeholder='Rechercher un gymnaste, club ou catégorie...']").type(gymnastFirstName);
    cy.contains(gymnastFirstName).parent().find("button").click(); 
    
    cy.contains("button", "Valider").click({ force: true });

    // 4. Verify Schedule is visible
    cy.contains("Groups & Gymnasts").should("be.visible");
    cy.contains("SOL (Début) / SOL (En cours)").should("be.visible");
    cy.contains("1 gymnastes").should("be.visible");
    cy.contains("SOL: 0/1 notes").should("be.visible");

    // 5. Generate Results
    cy.visit("/admin/competitions");
    cy.contains('[data-slot="card"]', compName).click();
    
    // Find the "Résultats" card and click its access link
    cy.contains('[data-slot="card"]', "Résultats").find('a').click();
    
    // Click Generate results
    cy.contains("button", "Générer/Actualiser").click();
    cy.contains("Full Workflow Category").should("be.visible");
    cy.contains("À vérifier").should("be.visible");
    cy.contains("Brouillon").should("be.visible");

    // vérifier que le gymnaste est dans la catégorie du résultat
    cy.contains("div", "Full Workflow Category").click();
    cy.contains("Résultats :").should("be.visible");
    cy.contains(gymnastFirstName).should("be.visible");
    cy.contains("Valider").should("be.visible");

    // vérifier que le planing soit public
    cy.visit("/competition");
    cy.contains('[data-slot="card"]', compName, { timeout: 10000 }).should("be.visible").click();
    cy.contains(compName).should("be.visible");
    
    cy.contains("div", "Programme & Horaires").click();
    cy.contains("div", "SOL").click();
    cy.contains(gymnastFirstName).should("be.visible");
    cy.contains("2015").should("be.visible");

    // Check that result is empty 
    cy.contains('button', "Résultats").click();
    cy.contains("Aucun résultat publié").should("be.visible");
  });
});
