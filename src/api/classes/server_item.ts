import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import { deepMerge } from "../../core/utils/object.ts";
import type { ServerItemStrict, ServerItemLoose, ServerItemCooldown } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A class for creating and working with Server Items.
 */
export class MinecraftServerItem extends MinecraftWriteable<ServerItemLoose, ServerItemStrict> {
    // #region Static
    /**
     * Creates a template item file.
     * @param identifier The item identifier.
     * @param stack_size An optional max stack size.
     * @param cooldown An optional cooldown duration.
     * @param subpath An optional subpath the file should be output to.
     * @returns The Item instance.
     */
    public static dummy(identifier: string, stack_size?: number, cooldown?: number, subpath?: string): MinecraftServerItem {
        const cooldownComp: ServerItemCooldown|undefined = cooldown !== undefined ? {category: "SHORTNAME", duration: cooldown} : undefined;

        return new MinecraftServerItem({
            "minecraft:item": {
                description: {
                    identifier,
                    menu_category: {
                        category: "items"
                    }
                },
                components: {
                    "minecraft:display_name": {
                        value: `item.$NAMESPACE:${identifier}.name`
                    },
                    "minecraft:icon": "$NAMESPACE:" + identifier,
                    "minecraft:max_stack_size": stack_size,
                    "minecraft:cooldown": cooldownComp,
                },
            }
        }, subpath);
    }

    /**
     * Creates a new item file using the skeletal attachable pattern.
     * @param identifier The item identifier.
     * @param stack_size An optional max stack size.
     * @param cooldown An optional cooldown duration.
     * @returns The Item instance.
     */
    public static attachable(identifier: string, stack_size?: number, cooldown?: number): MinecraftServerItem {
        const cooldownComp: ServerItemCooldown|undefined = cooldown !== undefined ? {category: "SHORTNAME", duration: cooldown} : undefined;

        return new MinecraftServerItem({
            "minecraft:item": {
                description: {
                    identifier,
                    menu_category: {
                        category: "items"
                    }
                },
                components: {
                    "minecraft:display_name": {
                        value: `item.$NAMESPACE:${identifier}.name`
                    },
                    "minecraft:icon": "$NAMESPACE:" + identifier,
                    "minecraft:max_stack_size": stack_size ?? 1,
                    "minecraft:cooldown": cooldownComp,
                    "minecraft:use_modifiers": {
                        use_duration: 30000,
                        movement_modifier: 1
                    }
                },
            }
        });
    }

    /**
     * Creates a weareable armor-type item.
     * @param identifier The item identifier.
     * @param slot The weapon slot, (i.e. helmet, chestplate, leggings, boots).
     * @param protection The protection level for the armor.
     * @returns The Item instance.
     */
    public static armor(identifier: string, slot: string, protection?: number): MinecraftServerItem {
        return new MinecraftServerItem({
            "minecraft:item": {
                description: {
                    identifier,
                    menu_category: {
                        category: "equipment"
                    }
                },
                components: {
                    "minecraft:display_name": {
                        value: `item.$NAMESPACE:${identifier}.name`
                    },
                    "minecraft:icon": "$NAMESPACE:" + identifier,
                    "minecraft:max_stack_size": 1,
                    "minecraft:wearable": {
                        protection,
                        slot
                    }
                },
            }
        });
    }

    // #endregion
    
    public get Item() : ServerItemLoose {
        return this.minecraftObj;
    }
    
    public get Identifier() : string {
        return this.minecraftObj["minecraft:item"].description?.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ServerItemLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }

    protected override validate(): ServerItemStrict {
        if (!this.minecraftObj["minecraft:item"]?.description?.identifier) {
            throw new Error("Item identifier is required");
        }

        if (!this.minecraftObj["minecraft:item"].description.identifier.includes(":")) {
            this.minecraftObj["minecraft:item"].description.identifier = `$NAMESPACE:${this.minecraftObj["minecraft:item"].description.identifier}`;
        }

        const baseline: ServerItemStrict = {
            format_version: "$FORMATVERSION",
            "minecraft:item": {
                description: {
                    identifier: "",
                    menu_category: {
                        category: "items"
                    }
                },
                components: {},
            }
        }

        return deepMerge(baseline, this.minecraftObj);
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        const response = {
            endpoint: `BP/items/${this.subpath}${this.Shortname}.json`,
            response: {
                name: `${this.Shortname}`,
                data: this.encode(),
            },
        };

        return response;
    }
}