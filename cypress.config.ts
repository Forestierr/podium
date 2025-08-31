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

          // The output from `convex run` can be multi-line. We need to find the
          // JSON object within the complete stdout string.
          const stdout = result.stdout.toString();

          const jsonStartIndex = stdout.lastIndexOf('{');
          if (jsonStartIndex === -1) {
            console.error("Convex output did not contain a JSON object:", stdout);
            throw new Error("Could not find JSON object in `convex run` output.");
          }

          // Extract the JSON string from the output.
          const jsonString = stdout.substring(jsonStartIndex);
          console.log("JSON string to be parsed:", jsonString);

          try {
            return JSON.parse(jsonString);
          } catch (e) {
            console.error("Failed to parse JSON from Convex output.", e);
            console.error("Attempted to parse:", jsonString);
            throw new Error("Invalid JSON received from `convex run`.");
          }
        },
      })
    },
  },
});
