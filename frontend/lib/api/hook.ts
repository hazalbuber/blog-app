"use client";

import { createApiHook, type EndpointActions } from "nucleus-core-ts/client";
import { type AllEndpoints, endpoints } from "./endpoints";
import { apiFactory } from "./factory";

export const useApiActions: () => EndpointActions<AllEndpoints> =
  createApiHook<AllEndpoints>(endpoints, apiFactory);
