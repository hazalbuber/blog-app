import {
  type AllGeneratedEndpointsWithEntityTypes,
  type EndpointDefinition,
  generateAllEndpoints,
  type InferEntity,
} from "nucleus-core-ts/client";
import { config } from "./config";

type Entities = typeof config.entities;

export type Entity<TName extends string> = InferEntity<Entities, TName>;

const extraEndpoints = {} satisfies Record<string, EndpointDefinition>;

type ExtraEndpointsType = typeof extraEndpoints;

export type AllEndpoints = AllGeneratedEndpointsWithEntityTypes<
  typeof config.entities,
  ExtraEndpointsType
>;

export const endpoints = generateAllEndpoints(
  config as unknown as Parameters<typeof generateAllEndpoints>[0],
  extraEndpoints,
) as AllEndpoints;
