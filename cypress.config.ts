import { defineConfig } from "cypress";

import spawn from "cross-spawn";

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    setupNodeEvents(on, config) {
      // const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
      //
      on('task', {
        async seedUser({ email, name, role }) {
          const args = [
            "convex",
            "run",
            "seed:createuserWithRole",
            `${JSON.stringify({ email, name, role })}`];

          const result = spawn.sync("npx", args, { encoding: "utf-8" });
          if (result.error) throw result.error;
          if (result.status !== 0) {
            console.error("ERROR", result.stderr.toString());
            throw new Error(`convex run failed with exit code ${result.status}`);
          }

          const stdout = result.stdout.toString();
          const jsonStartIndex = stdout.indexOf('{');
          const jsonEndIndex = stdout.lastIndexOf('}');
          
          if (jsonStartIndex === -1 || jsonEndIndex === -1) {
            console.error("Convex output did not contain a JSON object:", stdout);
            throw new Error("Could not find JSON object in `convex run` output.");
          }

          const jsonString = stdout.substring(jsonStartIndex, jsonEndIndex + 1);

          try {
            return JSON.parse(jsonString);
          } catch (e) {
            console.error("Failed to parse JSON from Convex output.", e);
            console.error("Attempted to parse:", jsonString);
            throw new Error("Invalid JSON received from `convex run`.");
          }
        },
        async seedJudgeFlow() {
          const args = [
            "convex",
            "run",
            "e2e_seeds:seedJudgeFlow"
          ];

          const result = spawn.sync("npx", args, { encoding: "utf-8" });
          if (result.status !== 0) {
            console.error("ERROR", result.stderr.toString());
            throw new Error(`convex run failed with exit code ${result.status}`);
          }

          let stdout = result.stdout.toString();
          // Strip ANSI escape codes
          stdout = stdout.replace(/\u001b\[[0-9;]*m/g, '');
          
          const jsonStartIndex = stdout.lastIndexOf('{');
          const jsonEndIndex = stdout.lastIndexOf('}');
          
          if (jsonStartIndex === -1 || jsonEndIndex === -1 || jsonEndIndex < jsonStartIndex) {
            console.error("Could not find valid JSON in convex output:", stdout);
            throw new Error("Invalid JSON in convex output");
          }

          const jsonString = stdout.substring(jsonStartIndex, jsonEndIndex + 1);
          
          try {
            const parsed = JSON.parse(jsonString);
            console.log("Seed data parsed successfully");
            return parsed;
          } catch (e) {
            console.error("Failed to parse JSON:", jsonString);
            throw e;
          }
        },
        async seedRotationFlow() {
          const args = [
            "convex",
            "run",
            "e2e_seeds:seedRotationFlow"
          ];

          const result = spawn.sync("npx", args, { encoding: "utf-8" });
          if (result.status !== 0) {
            console.error("ERROR", result.stderr.toString());
            throw new Error(`convex run failed with exit code ${result.status}`);
          }

          let stdout = result.stdout.toString();
          stdout = stdout.replace(/\u001b\[[0-9;]*m/g, '');
          
          const jsonStartIndex = stdout.lastIndexOf('{');
          const jsonEndIndex = stdout.lastIndexOf('}');
          
          if (jsonStartIndex === -1 || jsonEndIndex === -1 || jsonEndIndex < jsonStartIndex) {
            console.error("Could not find valid JSON in convex output:", stdout);
            throw new Error("Invalid JSON in convex output");
          }

          const jsonString = stdout.substring(jsonStartIndex, jsonEndIndex + 1);
          
          try {
            return JSON.parse(jsonString);
          } catch (e) {
            console.error("Failed to parse JSON:", jsonString);
            throw e;
          }
        },
        async seedSessionEndFlow() {
          const args = [
            "convex",
            "run",
            "e2e_seeds:seedSessionEndFlow"
          ];

          const result = spawn.sync("npx", args, { encoding: "utf-8" });
          if (result.status !== 0) {
            console.error("ERROR", result.stderr.toString());
            throw new Error(`convex run failed with exit code ${result.status}`);
          }

          let stdout = result.stdout.toString();
          stdout = stdout.replace(/\u001b\[[0-9;]*m/g, '');
          
          const jsonStartIndex = stdout.lastIndexOf('{');
          const jsonEndIndex = stdout.lastIndexOf('}');
          
          if (jsonStartIndex === -1 || jsonEndIndex === -1 || jsonEndIndex < jsonStartIndex) {
            console.error("Could not find valid JSON in convex output:", stdout);
            throw new Error("Invalid JSON in convex output");
          }

          const jsonString = stdout.substring(jsonStartIndex, jsonEndIndex + 1);
          
          try {
            return JSON.parse(jsonString);
          } catch (e) {
            console.error("Failed to parse JSON:", jsonString);
            throw e;
          }
        },
        async seedSpectatorFlow() {
          const args = [
            "convex",
            "run",
            "e2e_seeds:seedSpectatorFlow"
          ];

          const result = spawn.sync("npx", args, { encoding: "utf-8" });
          if (result.status !== 0) {
            console.error("ERROR", result.stderr.toString());
            throw new Error(`convex run failed with exit code ${result.status}`);
          }

          let stdout = result.stdout.toString();
          stdout = stdout.replace(/\u001b\[[0-9;]*m/g, '');
          
          const jsonStartIndex = stdout.lastIndexOf('{');
          const jsonEndIndex = stdout.lastIndexOf('}');
          
          if (jsonStartIndex === -1 || jsonEndIndex === -1 || jsonEndIndex < jsonStartIndex) {
            console.error("Could not find valid JSON in convex output:", stdout);
            throw new Error("Invalid JSON in convex output");
          }

          const jsonString = stdout.substring(jsonStartIndex, jsonEndIndex + 1);
          
          try {
            return JSON.parse(jsonString);
          } catch (e) {
            console.error("Failed to parse JSON:", jsonString);
            throw e;
          }
        },
        async completePanelScores({ panelId, gymnastIds }) {
          const args = [
            "convex",
            "run",
            "e2e_seeds:completePanelScores",
            `${JSON.stringify({ panelId, gymnastIds })}`
          ];

          const result = spawn.sync("npx", args, { encoding: "utf-8" });
          if (result.status !== 0) {
            console.error("ERROR", result.stderr.toString());
            throw new Error(`convex run failed with exit code ${result.status}`);
          }
          return null;
        },
        async seedFullWorkflowBase() {
          const args = ["convex", "run", "e2e_seeds:seedFullWorkflowBase"];
          const result = spawn.sync("npx", args, { encoding: "utf-8" });
          if (result.status !== 0) {
            console.error("ERROR", result.stderr.toString());
            throw new Error(`convex run failed with exit code ${result.status}`);
          }
          let stdout = result.stdout.toString();
          stdout = stdout.replace(/\u001b\[[0-9;]*m/g, '');
          const jsonStartIndex = stdout.indexOf('{');
          const jsonEndIndex = stdout.lastIndexOf('}');
          if (jsonStartIndex === -1 || jsonEndIndex === -1) throw new Error("Invalid JSON");
          return JSON.parse(stdout.substring(jsonStartIndex, jsonEndIndex + 1));
        }
      })
    },
  },
});