/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as ResendOTP from "../ResendOTP.js";
import type * as auth from "../auth.js";
import type * as helpers_errors from "../helpers/errors.js";
import type * as helpers_householdBootstrap from "../helpers/householdBootstrap.js";
import type * as helpers_requireRole from "../helpers/requireRole.js";
import type * as helpers_sampleData from "../helpers/sampleData.js";
import type * as helpers_stock from "../helpers/stock.js";
import type * as householdDeletion from "../householdDeletion.js";
import type * as households from "../households.js";
import type * as http from "../http.js";
import type * as lists from "../lists.js";
import type * as pantry from "../pantry.js";
import type * as recipes from "../recipes.js";
import type * as sessionManagement from "../sessionManagement.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  ResendOTP: typeof ResendOTP;
  auth: typeof auth;
  "helpers/errors": typeof helpers_errors;
  "helpers/householdBootstrap": typeof helpers_householdBootstrap;
  "helpers/requireRole": typeof helpers_requireRole;
  "helpers/sampleData": typeof helpers_sampleData;
  "helpers/stock": typeof helpers_stock;
  householdDeletion: typeof householdDeletion;
  households: typeof households;
  http: typeof http;
  lists: typeof lists;
  pantry: typeof pantry;
  recipes: typeof recipes;
  sessionManagement: typeof sessionManagement;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
