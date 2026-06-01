/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as audit_logger from "../audit_logger.js";
import type * as audit_logs from "../audit_logs.js";
import type * as auth from "../auth.js";
import type * as authAdapter from "../authAdapter.js";
import type * as auth_helpers from "../auth_helpers.js";
import type * as category from "../category.js";
import type * as competitions from "../competitions.js";
import type * as display_control from "../display_control.js";
import type * as e2e_seeds from "../e2e_seeds.js";
import type * as group from "../group.js";
import type * as gymnast from "../gymnast.js";
import type * as http from "../http.js";
import type * as judge from "../judge.js";
import type * as live from "../live.js";
import type * as migrations from "../migrations.js";
import type * as presence from "../presence.js";
import type * as results from "../results.js";
import type * as schedule from "../schedule.js";
import type * as scores from "../scores.js";
import type * as seed from "../seed.js";
import type * as test_test_utils from "../test/test_utils.js";
import type * as turnus from "../turnus.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  audit_logger: typeof audit_logger;
  audit_logs: typeof audit_logs;
  auth: typeof auth;
  authAdapter: typeof authAdapter;
  auth_helpers: typeof auth_helpers;
  category: typeof category;
  competitions: typeof competitions;
  display_control: typeof display_control;
  e2e_seeds: typeof e2e_seeds;
  group: typeof group;
  gymnast: typeof gymnast;
  http: typeof http;
  judge: typeof judge;
  live: typeof live;
  migrations: typeof migrations;
  presence: typeof presence;
  results: typeof results;
  schedule: typeof schedule;
  scores: typeof scores;
  seed: typeof seed;
  "test/test_utils": typeof test_test_utils;
  turnus: typeof turnus;
}>;
declare const fullApiWithMounts: typeof fullApi;

export declare const api: FilterApi<
  typeof fullApiWithMounts,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApiWithMounts,
  FunctionReference<any, "internal">
>;

export declare const components: {
  presence: {
    public: {
      disconnect: FunctionReference<
        "mutation",
        "internal",
        { sessionToken: string },
        null
      >;
      heartbeat: FunctionReference<
        "mutation",
        "internal",
        {
          interval?: number;
          roomId: string;
          sessionId: string;
          userId: string;
        },
        { roomToken: string; sessionToken: string }
      >;
      list: FunctionReference<
        "query",
        "internal",
        { limit?: number; roomToken: string },
        Array<{ lastDisconnected: number; online: boolean; userId: string }>
      >;
      listRoom: FunctionReference<
        "query",
        "internal",
        { limit?: number; onlineOnly?: boolean; roomId: string },
        Array<{ lastDisconnected: number; online: boolean; userId: string }>
      >;
      listUser: FunctionReference<
        "query",
        "internal",
        { limit?: number; onlineOnly?: boolean; userId: string },
        Array<{ lastDisconnected: number; online: boolean; roomId: string }>
      >;
      removeRoom: FunctionReference<
        "mutation",
        "internal",
        { roomId: string },
        null
      >;
      removeRoomUser: FunctionReference<
        "mutation",
        "internal",
        { roomId: string; userId: string },
        null
      >;
    };
  };
};
