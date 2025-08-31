/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as auth from "../auth.js";
import type * as authAdapter from "../authAdapter.js";
import type * as competitions from "../competitions.js";
import type * as http from "../http.js";
import type * as judge from "../judge.js";
import type * as results from "../results.js";
import type * as schedule from "../schedule.js";
import type * as seed from "../seed.js";
import type * as turnus from "../turnus.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  authAdapter: typeof authAdapter;
  competitions: typeof competitions;
  http: typeof http;
  judge: typeof judge;
  results: typeof results;
  schedule: typeof schedule;
  seed: typeof seed;
  turnus: typeof turnus;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
