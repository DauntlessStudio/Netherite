import type * as Generated from "./generated/server_entity.ts";
import type { Float } from "./float.ts";
import type { Molang } from "./molang.ts";
import type { Override } from "./open.ts";
import type { Components } from "./server_entity_components.ts";

interface ServerEntityPropertyBase {
    /** Whether the property's value is sent to clients, so resource pack Molang can read it. */
    client_sync?: boolean;
}
/** A `float` entity property. Whole numbers are written with a decimal point (`1.0`), as the game requires. */
export interface ServerEntityFloatProperty extends ServerEntityPropertyBase {
    type: "float";
    default: Float | Molang;
    range: [Float | Molang, Float | Molang];
}
/** An `int` entity property. */
export interface ServerEntityIntProperty extends ServerEntityPropertyBase {
    type: "int";
    default: number | Molang;
    range: [number | Molang, number | Molang];
}
/** An `enum` entity property. */
export interface ServerEntityEnumProperty extends ServerEntityPropertyBase {
    type: "enum";
    default: string;
    values: string[];
}
/** A `bool` entity property. */
export interface ServerEntityBoolProperty extends ServerEntityPropertyBase {
    type: "bool";
    default: boolean | Molang;
}
/** An entity property definition, under `description.properties`. */
export type ServerEntityPropertyType = ServerEntityFloatProperty | ServerEntityIntProperty | ServerEntityEnumProperty | ServerEntityBoolProperty;

/** An entity's `description`: identifier, spawn settings, properties and scripts. */
export type ServerEntityDescription = Override<Generated.Description, {
    properties?: { [name: string]: ServerEntityPropertyType };
}>;
/** An entity event: adds or removes component groups, sets properties, runs commands, triggers other events, ... */
export type ServerEntityEvents = Generated.EventBase;
/** A weighted entry of an event's `randomize` list. */
export type ServerEntityWeightedEvent = Generated.WeightedEventBase;
/** The `component_groups` of an entity, keyed by group name. */
export type ServerEntityComponentGroups = { [group: string]: Components };

/**
 * An entity file (`BP/entities/*.json`), as written to the pack.
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_entity.ts`.
 */
export interface ServerEntityStrict {
    format_version: Generated.FormatVersion;
    "minecraft:entity": {
        description: ServerEntityDescription;
        component_groups: ServerEntityComponentGroups;
        components: Components;
        events: { [event: string]: ServerEntityEvents };
    };
}
/** An entity file in which `format_version` and any part of `minecraft:entity` may be left out. */
export interface ServerEntityLoose {
    format_version?: Generated.FormatVersion;
    "minecraft:entity": {
        description?: Partial<ServerEntityDescription>;
        component_groups?: ServerEntityComponentGroups;
        components?: Components;
        events?: { [event: string]: ServerEntityEvents };
    };
}
