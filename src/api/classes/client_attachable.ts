import type { WriteableResponse, ModuleResponse } from "../../core/core.ts";
import { deepMerge } from "../../core/utils/object.ts";
import type { ClientAttachableStrict, ClientAttachableLoose } from "../types/index.ts";
import { MinecraftWriteable } from "./minecraft_writeable.ts";

/**
 * A class for creating and working with Client Attachables.
 */
export class MinecraftClientAttachable extends MinecraftWriteable<ClientAttachableLoose, ClientAttachableStrict> {
    /**
     * Creates a new attachable as a piece of armor.
     * @param name The unique item name.
     * @param piece The piece type (i.e. helmet, chestplate, etc).
     * @returns The Attachable instance.
     */
    public static armor(name: string, piece: string, subpath?: string): MinecraftClientAttachable {
        const setName = name.replace(`_${piece}`, "");

        return new MinecraftClientAttachable({
            format_version: "1.10.0",
            "minecraft:attachable": {
                description: {
                    identifier: `$NAMESPACE:${name}`,
                    materials: {
                        default: "armor",
                        enchanted: "armor_enchanted",
                    },
                    textures: {
                        default: `textures/$PATH/attachables/${setName}`,
                        enchanted: "textures/misc/enchanted_item_glint"
                    },
                    geometry: {
                        default: `geometry.$NAMESPACE.player.${setName}.${piece}`
                    },
                    scripts: {
                        initialize: [
                            "variable.is_first_person = 0.0;"
                        ],
                        pre_animation: [
                            "v.is_first_person = c.owning_entity->v.is_first_person;",
                            "v.is_paperdoll = c.owning_entity->v.is_paperdoll;"
                        ],
                        parent_setup: "variable.leggings_layer_visible = 0.0;"
                    },
                    render_controllers: [
                        "controller.render.armor"
                    ]
                }
            }
        }, subpath);
    }

    /**
     * Creates an attachable for a given item using the skeletal attachable pattern.
     * @param name The unique item name.
     * @returns The Attachable instance.
     */
    public static skeletal(name: string): MinecraftClientAttachable {
        return new MinecraftClientAttachable({
            format_version: "1.10.0",
            "minecraft:attachable": {
                description: {
                    identifier: `$NAMESPACE:${name}`,
                    materials: {
                        default: "entity_alphatest",
                        enchanted: "entity_alphatest_glint",
                    },
                    textures: {
                        default: `textures/$PATH/attachables/${name}`,
                        enchanted: "textures/misc/enchanted_item_glint"
                    },
                    geometry: {
                        default: `geometry.$NAMESPACE.player.${name}`
                    },
                    animations: {
                        [`ctrl.${name}`]: `controller.animation.$NAMESPACE.item.custom_items.${name}`,
                        [`${name}.idle.first_person`]: `animation.$NAMESPACE.item.${name}.idle.first_person`,
                        [`${name}.idle.third_person`]: `animation.$NAMESPACE.item.${name}.idle.third_person`,
                        [`${name}.attack.first_person`]: `animation.$NAMESPACE.item.${name}.attack.first_person`,
                        [`${name}.attack.third_person`]: `animation.$NAMESPACE.item.${name}.attack.third_person`,
                    },
                    scripts: {
                        pre_animation: [
                            "variable.is_first_person = c.is_first_person;",
                        ],
                        animate: [
                            `ctrl.${name}`,
                        ],
                    },
                    render_controllers: [
                        "controller.render.item_default"
                    ]
                }
            }
        });
    }
    
    public get Attachable() : ClientAttachableLoose {
        return this.minecraftObj;
    }
    
    public get Identifier() : string {
        return this.minecraftObj["minecraft:attachable"].description.identifier ?? "$NAMESPACE:SHORTNAME";
    }

    constructor(obj: ClientAttachableLoose, protected readonly subpath: string = "") {
        super(obj);
        this.subpath &&= this.subpath + "/";
    }
    
    protected validate(): ClientAttachableStrict {
        if (!this.minecraftObj["minecraft:attachable"]?.description?.identifier) {
            throw new Error("Attachable identifier is required");
        }

        if (!this.minecraftObj["minecraft:attachable"].description.identifier.includes(":")) {
            this.minecraftObj["minecraft:attachable"].description.identifier = `$NAMESPACE:${this.minecraftObj["minecraft:attachable"].description.identifier}`;
        }

        const baseline: ClientAttachableStrict = {
            format_version: "1.10.0",
            "minecraft:attachable": {
                description: {
                    identifier: "",
                    materials: {},
                    geometry: {},
                    textures: {},
                    render_controllers: []
                },
            }
        }

        return deepMerge(baseline, this.minecraftObj);
    }

    protected generate(): WriteableResponse<ModuleResponse> {
        const data = this.encode();

        return {
            endpoint: `RP/attachables/${this.subpath}${this.Shortname}.json`,
            response: {
                name: this.Shortname,
                data,
            }
        }
    }
}