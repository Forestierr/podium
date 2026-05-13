describe("Judge Offline Mode", () => {
  let judgeData: any;

  before(() => {
    cy.task("seedJudgeFlow").then((data: any) => {
      judgeData = data;
    });
  });

  beforeEach(() => {
    // Login
    cy.visit("/judge");
    cy.get("input#code").type(judgeData?.accessCode || "E2E-JUDGE");
    cy.contains("button", "Se connecter").click();
    
    cy.url({ timeout: 10000 }).should("include", "/judge/competition");
    cy.get("button.p-5", { timeout: 15000 }).should("have.length.at.least", 2);
  });

  it("should save score locally when offline and sync when online", () => {
    const gymnast1 = judgeData?.gymnast1FirstName || "Nadia";
    
    // 1. Go Offline
    cy.log("Switching to OFFLINE mode");
    cy.window().then((win) => {
      // Mock navigator.onLine
      Object.defineProperty(win.navigator, 'onLine', { value: false, configurable: true });
      // Trigger offline event
      win.dispatchEvent(new Event('offline'));
    });

    // Verify UI shows offline status (WifiOff icon)
    cy.get('svg.text-red-500.animate-pulse', { timeout: 5000 }).should('be.visible');

    // 2. Score the gymnast while offline
    cy.contains("button.p-5", gymnast1).click();
    cy.get("input#score1").type("9.2");
    cy.get("input#score2").type("9.4");
    
    // The "check" icon should NOT be visible yet in the list because it's not synced to Convex
    cy.get("button.p-5").eq(0).find('svg.text-green-600').should('not.exist');

    cy.contains("button", "Sauvegarder").click();
    
    // Wait a bit to ensure local processing
    cy.wait(500);

    // 3. Go Online
    cy.log("Switching to ONLINE mode");
    cy.window().then((win) => {
      // Mock navigator.onLine
      Object.defineProperty(win.navigator, 'onLine', { value: true, configurable: true });
      // Trigger online event
      win.dispatchEvent(new Event('online'));
    });

    // Verify UI shows online status (Wifi icon)
    cy.get('svg.text-green-500', { timeout: 5000 }).should('be.visible');

    // 4. Verify synchronization
    // The "check" icon should appear once Convex receives the data
    cy.get("button.p-5", { timeout: 10000 }).eq(0).find('svg.text-green-600').should('be.visible');

    // 5. Verify the data is actually on the server by reloading
    cy.reload();
    cy.get("button.p-5", { timeout: 15000 }).eq(0).find('svg.text-green-600').should('be.visible');
    
    // Re-select and check values
    cy.contains("button.p-5", gymnast1).click();
    cy.get("input#score1").should("have.value", "9.2");
    cy.get("input#score2").should("have.value", "9.4");
  });
});
