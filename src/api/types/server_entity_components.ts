import type * as Generated from "./generated/server_entity.ts";
import type { Override } from "./open.ts";

/** The `priority` every `minecraft:behavior.*` component has. Lower values run first. */
export interface BaseBehavior {
    priority: number;
}
/** A trigger: the `event` to run on `target` when `filters` pass. */
export type Trigger = Generated.TypesTrigger;
/** An entry of `entity_types`, as used by targeting and avoidance behaviors. */
export type EntityType = Generated.EntityType;
/** Settings shared by the `minecraft:movement.*` components. */
export type SharedMovement = NonNullable<Generated.Components["minecraft:movement.basic"]>;
/** Settings shared by the `minecraft:navigation.*` components. */
export type SharedNavigation = NonNullable<Generated.Components["minecraft:navigation.walk"]>;
/** Settings shared by behaviors that run for a random duration, then wait for a random cooldown. */
export interface SharedBehaviorTimer extends BaseBehavior {
    cooldown_range?: [number, number];
    duration_range?: [number, number];
    on_end?: Trigger;
    on_start?: Trigger;
}

/**
 * `minecraft:pushable`: whether the entity can be pushed by entities and pistons. Vanilla still uses it, but it is
 * replaced by `minecraft:pushable_by_entity` and `minecraft:pushable_by_block`, which `MinecraftServerEntity` writes
 * in its place. The schema doesn't list it.
 */
export interface Pushable {
    is_pushable?: boolean;
    is_pushable_by_piston?: boolean;
}
/** `minecraft:behavior.follow_target_captain`: follows the patrol captain. Vanilla uses it; the schema doesn't list it. */
export interface BehaviorFollowTargetCaptain extends BaseBehavior {
    follow_distance?: number;
    within_radius?: number;
    speed_multiplier?: number;
}

/** `minecraft:timer`: fires an event after a time. `time` may also be a `[min, max]` range, as vanilla uses. */
export type Timer = Omit<NonNullable<Generated.Components["minecraft:timer"]>, "time"> & {
    time?: NonNullable<Generated.Timer["time"]> | [number, number];
};

/**
 * `minecraft:behavior.ranged_attack`. Netherite adds the legacy `attack_radius`, `attack_interval_min` and
 * `attack_interval_max`, which vanilla still uses but the schema doesn't list.
 */
export type BehaviorRangedAttack = NonNullable<Generated.Components["minecraft:behavior.ranged_attack"]> & {
    /** Maximum distance the target can be for this mob to fire. */
    attack_radius?: number;
    /** Minimum time between attacks, in seconds. */
    attack_interval_min?: number;
    /** Maximum time between attacks, in seconds. */
    attack_interval_max?: number;
};

/**
 * An entity's components (`minecraft:entity` > `components`, or a component group).
 * Generated from the community Bedrock schemas, see `src/api/types/generated/server_entity.ts`.
 */
export type Components = Override<Generated.Components, {
    "minecraft:pushable"?: Pushable;
    "minecraft:behavior.follow_target_captain"?: BehaviorFollowTargetCaptain;
    "minecraft:timer"?: Timer;
    "minecraft:behavior.ranged_attack"?: BehaviorRangedAttack;
}>;

/** @deprecated `minecraft:behavior.enderman_leave_block` no longer exists, so it is no longer part of {@link Components}. */
export type BehaviorEndermanLeaveBlock = Record<string, unknown>;
/** @deprecated `minecraft:behavior.enderman_take_block` no longer exists, so it is no longer part of {@link Components}. */
export type BehaviorEndermanTakeBlock = Record<string, unknown>;
/** @deprecated `minecraft:dash` replaced by `minecraft:dash_action`, so it is no longer part of {@link Components}. */
export type Dash = Record<string, unknown>;

/** `minecraft:behavior.admire_item` */
export type BehaviorAdmireItem = NonNullable<Components["minecraft:behavior.admire_item"]>;
/** `minecraft:behavior.avoid_block` */
export type BehaviorAvoidBlock = NonNullable<Components["minecraft:behavior.avoid_block"]>;
/** `minecraft:behavior.avoid_mob_type` */
export type BehaviorAvoidMobType = NonNullable<Components["minecraft:behavior.avoid_mob_type"]>;
/** `minecraft:behavior.barter` */
export type BehaviorBarter = NonNullable<Components["minecraft:behavior.barter"]>;
/** `minecraft:behavior.beg` */
export type BehaviorBeg = NonNullable<Components["minecraft:behavior.beg"]>;
/** `minecraft:behavior.break_door` */
export type BehaviorBreakDoor = NonNullable<Components["minecraft:behavior.break_door"]>;
/** `minecraft:behavior.breed` */
export type BehaviorBreed = NonNullable<Components["minecraft:behavior.breed"]>;
/** `minecraft:behavior.celebrate` */
export type BehaviorCelebrate = NonNullable<Components["minecraft:behavior.celebrate"]>;
/** `minecraft:behavior.celebrate_survive` */
export type BehaviorCelebrateSurvive = NonNullable<Components["minecraft:behavior.celebrate_survive"]>;
/** `minecraft:behavior.charge_attack` */
export type BehaviorChargeAttack = NonNullable<Components["minecraft:behavior.charge_attack"]>;
/** `minecraft:behavior.charge_held_item` */
export type BehaviorChargeHeldItem = NonNullable<Components["minecraft:behavior.charge_held_item"]>;
/** `minecraft:behavior.circle_around_anchor` */
export type BehaviorCircleAroundAnchor = NonNullable<Components["minecraft:behavior.circle_around_anchor"]>;
/** `minecraft:behavior.controlled_by_player` */
export type BehaviorControlledByPlayer = NonNullable<Components["minecraft:behavior.controlled_by_player"]>;
/** `minecraft:behavior.croak` */
export type BehaviorCroak = NonNullable<Components["minecraft:behavior.croak"]>;
/** `minecraft:behavior.defend_trusted_target` */
export type BehaviorDefendTrustedTarget = NonNullable<Components["minecraft:behavior.defend_trusted_target"]>;
/** `minecraft:behavior.defend_village_target` */
export type BehaviorDefendVillageTarget = NonNullable<Components["minecraft:behavior.defend_village_target"]>;
/** `minecraft:behavior.delayed_attack` */
export type BehaviorDelayedAttack = NonNullable<Components["minecraft:behavior.delayed_attack"]>;
/** `minecraft:behavior.dig` */
export type BehaviorDig = NonNullable<Components["minecraft:behavior.dig"]>;
/** `minecraft:behavior.door_interact` */
export type BehaviorDoorInteract = NonNullable<Components["minecraft:behavior.door_interact"]>;
/** `minecraft:behavior.dragonchargeplayer` */
export type BehaviorDragonChargePlayer = NonNullable<Components["minecraft:behavior.dragonchargeplayer"]>;
/** `minecraft:behavior.dragondeath` */
export type BehaviorDragonDeath = NonNullable<Components["minecraft:behavior.dragondeath"]>;
/** `minecraft:behavior.dragonflaming` */
export type BehaviorDragonFlaming = NonNullable<Components["minecraft:behavior.dragonflaming"]>;
/** `minecraft:behavior.dragonholdingpattern` */
export type BehaviorDragonHoldingPattern = NonNullable<Components["minecraft:behavior.dragonholdingpattern"]>;
/** `minecraft:behavior.dragonlanding` */
export type BehaviorDragonLanding = NonNullable<Components["minecraft:behavior.dragonlanding"]>;
/** `minecraft:behavior.dragonscanning` */
export type BehaviorDragonScanning = NonNullable<Components["minecraft:behavior.dragonscanning"]>;
/** `minecraft:behavior.dragonstrafeplayer` */
export type BehaviorDragonStrafePlayer = NonNullable<Components["minecraft:behavior.dragonstrafeplayer"]>;
/** `minecraft:behavior.dragontakeoff` */
export type BehaviorDragonTakeOff = NonNullable<Components["minecraft:behavior.dragontakeoff"]>;
/** `minecraft:behavior.drink_milk` */
export type BehaviorDrinkMilk = NonNullable<Components["minecraft:behavior.drink_milk"]>;
/** `minecraft:behavior.drink_potion` */
export type BehaviorDrinkPotion = NonNullable<Components["minecraft:behavior.drink_potion"]>;
/** `minecraft:behavior.drop_item_for` */
export type BehaviorDropItemFor = NonNullable<Components["minecraft:behavior.drop_item_for"]>;
/** `minecraft:behavior.eat_block` */
export type BehaviorEatBlock = NonNullable<Components["minecraft:behavior.eat_block"]>;
/** `minecraft:behavior.eat_carried_item` */
export type BehaviorEatCarriedItem = NonNullable<Components["minecraft:behavior.eat_carried_item"]>;
/** `minecraft:behavior.eat_mob` */
export type BehaviorEatMob = NonNullable<Components["minecraft:behavior.eat_mob"]>;
/** `minecraft:behavior.emerge` */
export type BehaviorEmerge = NonNullable<Components["minecraft:behavior.emerge"]>;
/** `minecraft:behavior.equip_item` */
export type BehaviorEquipItem = NonNullable<Components["minecraft:behavior.equip_item"]>;
/** `minecraft:behavior.explore_outskirts` */
export type BehaviorExploreOutskirts = NonNullable<Components["minecraft:behavior.explore_outskirts"]>;
/** `minecraft:behavior.fertilize_farm_block` */
export type BehaviorFertilizeFarmBlock = NonNullable<Components["minecraft:behavior.fertilize_farm_block"]>;
/** `minecraft:behavior.find_cover` */
export type BehaviorFindCover = NonNullable<Components["minecraft:behavior.find_cover"]>;
/** `minecraft:behavior.find_mount` */
export type BehaviorFindMount = NonNullable<Components["minecraft:behavior.find_mount"]>;
/** `minecraft:behavior.find_underwater_treasure` */
export type BehaviorFindUnderwaterTreasure = NonNullable<Components["minecraft:behavior.find_underwater_treasure"]>;
/** `minecraft:behavior.fire_at_target` */
export type BehaviorFireAtTarget = NonNullable<Components["minecraft:behavior.fire_at_target"]>;
/** `minecraft:behavior.flee_sun` */
export type BehaviorFleeSun = NonNullable<Components["minecraft:behavior.flee_sun"]>;
/** `minecraft:behavior.float` */
export type BehaviorFloat = NonNullable<Components["minecraft:behavior.float"]>;
/** `minecraft:behavior.float_wander` */
export type BehaviorFloatWander = NonNullable<Components["minecraft:behavior.float_wander"]>;
/** `minecraft:behavior.follow_caravan` */
export type BehaviorFollowCaravan = NonNullable<Components["minecraft:behavior.follow_caravan"]>;
/** `minecraft:behavior.follow_mob` */
export type BehaviorFollowMob = NonNullable<Components["minecraft:behavior.follow_mob"]>;
/** `minecraft:behavior.follow_owner` */
export type BehaviorFollowOwner = NonNullable<Components["minecraft:behavior.follow_owner"]>;
/** `minecraft:behavior.follow_parent` */
export type BehaviorFollowParent = NonNullable<Components["minecraft:behavior.follow_parent"]>;
/** `minecraft:behavior.go_and_give_items_to_noteblock` */
export type BehaviorGoAndGiveItemsToNoteblock = NonNullable<Components["minecraft:behavior.go_and_give_items_to_noteblock"]>;
/** `minecraft:behavior.go_and_give_items_to_owner` */
export type BehaviorGoAndGiveItemsToOwner = NonNullable<Components["minecraft:behavior.go_and_give_items_to_owner"]>;
/** `minecraft:behavior.go_home` */
export type BehaviorGoHome = NonNullable<Components["minecraft:behavior.go_home"]>;
/** `minecraft:behavior.guardian_attack` */
export type BehaviorGuardianAttack = NonNullable<Components["minecraft:behavior.guardian_attack"]>;
/** `minecraft:behavior.harvest_farm_block` */
export type BehaviorHarvestFarmBlock = NonNullable<Components["minecraft:behavior.harvest_farm_block"]>;
/** `minecraft:behavior.hide` */
export type BehaviorHide = NonNullable<Components["minecraft:behavior.hide"]>;
/** `minecraft:behavior.hold_ground` */
export type BehaviorHoldGround = NonNullable<Components["minecraft:behavior.hold_ground"]>;
/** `minecraft:behavior.hurt_by_target` */
export type BehaviorHurtByTarget = NonNullable<Components["minecraft:behavior.hurt_by_target"]>;
/** `minecraft:behavior.inspect_bookshelf` */
export type BehaviorInspectBookshelf = NonNullable<Components["minecraft:behavior.inspect_bookshelf"]>;
/** `minecraft:behavior.investigate_suspicious_location` */
export type BehaviorInvestigateSuspiciousLocation = NonNullable<Components["minecraft:behavior.investigate_suspicious_location"]>;
/** `minecraft:behavior.jump_around_target` */
export type BehaviorJumpAroundTarget = NonNullable<Components["minecraft:behavior.jump_around_target"]>;
/** `minecraft:behavior.jump_to_block` */
export type BehaviorJumpToBlock = NonNullable<Components["minecraft:behavior.jump_to_block"]>;
/** `minecraft:behavior.knockback_roar` */
export type BehaviorKnockbackRoar = NonNullable<Components["minecraft:behavior.knockback_roar"]>;
/** `minecraft:behavior.lay_down` */
export type BehaviorLayDown = NonNullable<Components["minecraft:behavior.lay_down"]>;
/** `minecraft:behavior.lay_egg` */
export type BehaviorLayEgg = NonNullable<Components["minecraft:behavior.lay_egg"]>;
/** `minecraft:behavior.leap_at_target` */
export type BehaviorLeapAtTarget = NonNullable<Components["minecraft:behavior.leap_at_target"]>;
/** `minecraft:behavior.look_at_entity` */
export type BehaviorLookAtEntity = NonNullable<Components["minecraft:behavior.look_at_entity"]>;
/** `minecraft:behavior.look_at_player` */
export type BehaviorLookAtPlayer = NonNullable<Components["minecraft:behavior.look_at_player"]>;
/** `minecraft:behavior.look_at_target` */
export type BehaviorLookAtTarget = NonNullable<Components["minecraft:behavior.look_at_target"]>;
/** `minecraft:behavior.look_at_trading_player` */
export type BehaviorLookAtTradingPlayer = NonNullable<Components["minecraft:behavior.look_at_trading_player"]>;
/** `minecraft:behavior.make_love` */
export type BehaviorMakeLove = NonNullable<Components["minecraft:behavior.make_love"]>;
/** `minecraft:behavior.melee_attack` */
export type BehaviorMeleeAttack = NonNullable<Components["minecraft:behavior.melee_attack"]>;
/** `minecraft:behavior.melee_box_attack` */
export type BehaviorMeleeBoxAttack = NonNullable<Components["minecraft:behavior.melee_box_attack"]>;
/** `minecraft:behavior.mingle` */
export type BehaviorMingle = NonNullable<Components["minecraft:behavior.mingle"]>;
/** `minecraft:behavior.mount_pathing` */
export type BehaviorMountPathing = NonNullable<Components["minecraft:behavior.mount_pathing"]>;
/** `minecraft:behavior.move_around_target` */
export type BehaviorMoveAroundTarget = NonNullable<Components["minecraft:behavior.move_around_target"]>;
/** `minecraft:behavior.move_indoors` */
export type BehaviorMoveIndoors = NonNullable<Components["minecraft:behavior.move_indoors"]>;
/** `minecraft:behavior.move_outdoors` */
export type BehaviorMoveOutdoors = NonNullable<Components["minecraft:behavior.move_outdoors"]>;
/** `minecraft:behavior.move_through_village` */
export type BehaviorMoveThroughVillage = NonNullable<Components["minecraft:behavior.move_through_village"]>;
/** `minecraft:behavior.move_to_block` */
export type BehaviorMoveToBlock = NonNullable<Components["minecraft:behavior.move_to_block"]>;
/** `minecraft:behavior.move_to_land` */
export type BehaviorMoveToLand = NonNullable<Components["minecraft:behavior.move_to_land"]>;
/** `minecraft:behavior.move_to_lava` */
export type BehaviorMoveToLava = NonNullable<Components["minecraft:behavior.move_to_lava"]>;
/** `minecraft:behavior.move_to_liquid` */
export type BehaviorMoveToLiquid = NonNullable<Components["minecraft:behavior.move_to_liquid"]>;
/** `minecraft:behavior.move_to_poi` */
export type BehaviorMoveToPOI = NonNullable<Components["minecraft:behavior.move_to_poi"]>;
/** `minecraft:behavior.move_to_random_block` */
export type BehaviorMoveToRandomBlock = NonNullable<Components["minecraft:behavior.move_to_random_block"]>;
/** `minecraft:behavior.move_to_village` */
export type BehaviorMoveToVillage = NonNullable<Components["minecraft:behavior.move_to_village"]>;
/** `minecraft:behavior.move_to_water` */
export type BehaviorMoveToWater = NonNullable<Components["minecraft:behavior.move_to_water"]>;
/** `minecraft:behavior.move_towards_dwelling_restriction` */
export type BehaviorMoveTowardsDwellingRestriction = NonNullable<Components["minecraft:behavior.move_towards_dwelling_restriction"]>;
/** `minecraft:behavior.move_towards_home_restriction` */
export type BehaviorMoveTowardsHomeRestriction = NonNullable<Components["minecraft:behavior.move_towards_home_restriction"]>;
/** `minecraft:behavior.move_towards_target` */
export type BehaviorMoveTowardsTarget = NonNullable<Components["minecraft:behavior.move_towards_target"]>;
/** `minecraft:behavior.nap` */
export type BehaviorNap = NonNullable<Components["minecraft:behavior.nap"]>;
/** `minecraft:behavior.nearest_attackable_target` */
export type BehaviorNearestAttackableTarget = NonNullable<Components["minecraft:behavior.nearest_attackable_target"]>;
/** `minecraft:behavior.nearest_prioritized_attackable_target` */
export type BehaviorNearestPrioritizedAttackableTarget = NonNullable<Components["minecraft:behavior.nearest_prioritized_attackable_target"]>;
/** `minecraft:behavior.ocelot_sit_on_block` */
export type BehaviorOcelotSitOnBlock = NonNullable<Components["minecraft:behavior.ocelot_sit_on_block"]>;
/** `minecraft:behavior.ocelotattack` */
export type BehaviorOcelotAttack = NonNullable<Components["minecraft:behavior.ocelotattack"]>;
/** `minecraft:behavior.offer_flower` */
export type BehaviorOfferFlower = NonNullable<Components["minecraft:behavior.offer_flower"]>;
/** `minecraft:behavior.open_door` */
export type BehaviorOpenDoor = NonNullable<Components["minecraft:behavior.open_door"]>;
/** `minecraft:behavior.owner_hurt_by_target` */
export type BehaviorOwnerHurtByTarget = NonNullable<Components["minecraft:behavior.owner_hurt_by_target"]>;
/** `minecraft:behavior.owner_hurt_target` */
export type BehaviorOwnerHurtTarget = NonNullable<Components["minecraft:behavior.owner_hurt_target"]>;
/** `minecraft:behavior.panic` */
export type BehaviorPanic = NonNullable<Components["minecraft:behavior.panic"]>;
/** `minecraft:behavior.pet_sleep_with_owner` */
export type BehaviorPetSleepWithOwner = NonNullable<Components["minecraft:behavior.pet_sleep_with_owner"]>;
/** `minecraft:behavior.pickup_items` */
export type BehaviorPickupItems = NonNullable<Components["minecraft:behavior.pickup_items"]>;
/** `minecraft:behavior.play` */
export type BehaviorPlay = NonNullable<Components["minecraft:behavior.play"]>;
/** `minecraft:behavior.play_dead` */
export type BehaviorPlayDead = NonNullable<Components["minecraft:behavior.play_dead"]>;
/** `minecraft:behavior.player_ride_tamed` */
export type BehaviorPlayerRideTamed = NonNullable<Components["minecraft:behavior.player_ride_tamed"]>;
/** `minecraft:behavior.raid_garden` */
export type BehaviorRaidGarden = NonNullable<Components["minecraft:behavior.raid_garden"]>;
/** `minecraft:behavior.ram_attack` */
export type BehaviorRamAttack = NonNullable<Components["minecraft:behavior.ram_attack"]>;
/** `minecraft:behavior.random_breach` */
export type BehaviorRandomBreach = NonNullable<Components["minecraft:behavior.random_breach"]>;
/** `minecraft:behavior.random_fly` */
export type BehaviorRandomFly = NonNullable<Components["minecraft:behavior.random_fly"]>;
/** `minecraft:behavior.random_hover` */
export type BehaviorRandomHover = NonNullable<Components["minecraft:behavior.random_hover"]>;
/** `minecraft:behavior.random_look_around` */
export type BehaviorRandomLookAround = NonNullable<Components["minecraft:behavior.random_look_around"]>;
/** `minecraft:behavior.random_look_around_and_sit` */
export type BehaviorRandomLookAroundAndSit = NonNullable<Components["minecraft:behavior.random_look_around_and_sit"]>;
/** `minecraft:behavior.random_search_and_dig` */
export type BehaviorRandomSearchAndDig = NonNullable<Components["minecraft:behavior.random_search_and_dig"]>;
/** `minecraft:behavior.random_sitting` */
export type BehaviorRandomSitting = NonNullable<Components["minecraft:behavior.random_sitting"]>;
/** `minecraft:behavior.random_stroll` */
export type BehaviorRandomStroll = NonNullable<Components["minecraft:behavior.random_stroll"]>;
/** `minecraft:behavior.random_swim` */
export type BehaviorRandomSwim = NonNullable<Components["minecraft:behavior.random_swim"]>;
/** `minecraft:behavior.receive_love` */
export type BehaviorReceiveLove = NonNullable<Components["minecraft:behavior.receive_love"]>;
/** `minecraft:behavior.restrict_open_door` */
export type BehaviorRestrictOpenDoor = NonNullable<Components["minecraft:behavior.restrict_open_door"]>;
/** `minecraft:behavior.restrict_sun` */
export type BehaviorRestrictSun = NonNullable<Components["minecraft:behavior.restrict_sun"]>;
/** `minecraft:behavior.rise_to_liquid_level` */
export type BehaviorRiseToLiquidLevel = NonNullable<Components["minecraft:behavior.rise_to_liquid_level"]>;
/** `minecraft:behavior.roar` */
export type BehaviorRoar = NonNullable<Components["minecraft:behavior.roar"]>;
/** `minecraft:behavior.roll` */
export type BehaviorRoll = NonNullable<Components["minecraft:behavior.roll"]>;
/** `minecraft:behavior.run_around_like_crazy` */
export type BehaviorRunAroundLikeCrazy = NonNullable<Components["minecraft:behavior.run_around_like_crazy"]>;
/** `minecraft:behavior.scared` */
export type BehaviorScared = NonNullable<Components["minecraft:behavior.scared"]>;
/** `minecraft:behavior.send_event` */
export type BehaviorSendEvent = NonNullable<Components["minecraft:behavior.send_event"]>;
/** `minecraft:behavior.share_items` */
export type BehaviorShareItems = NonNullable<Components["minecraft:behavior.share_items"]>;
/** `minecraft:behavior.silverfish_merge_with_stone` */
export type BehaviorSilverfishMergeWithStone = NonNullable<Components["minecraft:behavior.silverfish_merge_with_stone"]>;
/** `minecraft:behavior.silverfish_wake_up_friends` */
export type BehaviorSilverfishWakeUpFriends = NonNullable<Components["minecraft:behavior.silverfish_wake_up_friends"]>;
/** `minecraft:behavior.skeleton_horse_trap` */
export type BehaviorSkeletonHorseTrap = NonNullable<Components["minecraft:behavior.skeleton_horse_trap"]>;
/** `minecraft:behavior.sleep` */
export type BehaviorSleep = NonNullable<Components["minecraft:behavior.sleep"]>;
/** `minecraft:behavior.slime_attack` */
export type BehaviorSlimeAttack = NonNullable<Components["minecraft:behavior.slime_attack"]>;
/** `minecraft:behavior.slime_float` */
export type BehaviorSlimeFloat = NonNullable<Components["minecraft:behavior.slime_float"]>;
/** `minecraft:behavior.slime_keep_on_jumping` */
export type BehaviorSlimeKeepOnJumping = NonNullable<Components["minecraft:behavior.slime_keep_on_jumping"]>;
/** `minecraft:behavior.slime_random_direction` */
export type BehaviorSlimeRandomDirection = NonNullable<Components["minecraft:behavior.slime_random_direction"]>;
/** `minecraft:behavior.snacking` */
export type BehaviorSnacking = NonNullable<Components["minecraft:behavior.snacking"]>;
/** `minecraft:behavior.sneeze` */
export type BehaviorSneeze = NonNullable<Components["minecraft:behavior.sneeze"]>;
/** `minecraft:behavior.sniff` */
export type BehaviorSniff = NonNullable<Components["minecraft:behavior.sniff"]>;
/** `minecraft:behavior.sonic_boom` */
export type BehaviorSonicBoom = NonNullable<Components["minecraft:behavior.sonic_boom"]>;
/** `minecraft:behavior.squid_dive` */
export type BehaviorSquidDive = NonNullable<Components["minecraft:behavior.squid_dive"]>;
/** `minecraft:behavior.squid_flee` */
export type BehaviorSquidFlee = NonNullable<Components["minecraft:behavior.squid_flee"]>;
/** `minecraft:behavior.squid_idle` */
export type BehaviorSquidIdle = NonNullable<Components["minecraft:behavior.squid_idle"]>;
/** `minecraft:behavior.squid_move_away_from_ground` */
export type BehaviorSquidMoveAwayFromGround = NonNullable<Components["minecraft:behavior.squid_move_away_from_ground"]>;
/** `minecraft:behavior.squid_out_of_water` */
export type BehaviorSquidOutOfWater = NonNullable<Components["minecraft:behavior.squid_out_of_water"]>;
/** `minecraft:behavior.stalk_and_pounce_on_target` */
export type BehaviorStalkAndPounceOnTarget = NonNullable<Components["minecraft:behavior.stalk_and_pounce_on_target"]>;
/** `minecraft:behavior.stay_near_noteblock` */
export type BehaviorStayNearNoteblock = NonNullable<Components["minecraft:behavior.stay_near_noteblock"]>;
/** `minecraft:behavior.stay_while_sitting` */
export type BehaviorStayWhileSitting = NonNullable<Components["minecraft:behavior.stay_while_sitting"]>;
/** `minecraft:behavior.stomp_attack` */
export type BehaviorStompAttack = NonNullable<Components["minecraft:behavior.stomp_attack"]>;
/** `minecraft:behavior.stomp_turtle_egg` */
export type BehaviorStompTurtleEgg = NonNullable<Components["minecraft:behavior.stomp_turtle_egg"]>;
/** `minecraft:behavior.stroll_towards_village` */
export type BehaviorStrollTowardsVillage = NonNullable<Components["minecraft:behavior.stroll_towards_village"]>;
/** `minecraft:behavior.summon_entity` */
export type BehaviorSummonEntity = NonNullable<Components["minecraft:behavior.summon_entity"]>;
/** `minecraft:behavior.swell` */
export type BehaviorSwell = NonNullable<Components["minecraft:behavior.swell"]>;
/** `minecraft:behavior.swim_idle` */
export type BehaviorSwimIdle = NonNullable<Components["minecraft:behavior.swim_idle"]>;
/** `minecraft:behavior.swim_up_for_breath` */
export type BehaviorSwimUpForBreath = NonNullable<Components["minecraft:behavior.swim_up_for_breath"]>;
/** `minecraft:behavior.swim_wander` */
export type BehaviorSwimWander = NonNullable<Components["minecraft:behavior.swim_wander"]>;
/** `minecraft:behavior.swim_with_entity` */
export type BehaviorSwimWithEntity = NonNullable<Components["minecraft:behavior.swim_with_entity"]>;
/** `minecraft:behavior.swoop_attack` */
export type BehaviorSwoopAttack = NonNullable<Components["minecraft:behavior.swoop_attack"]>;
/** `minecraft:behavior.take_flower` */
export type BehaviorTakeFlower = NonNullable<Components["minecraft:behavior.take_flower"]>;
/** `minecraft:behavior.teleport_to_owner` */
export type BehaviorTeleportToOwner = NonNullable<Components["minecraft:behavior.teleport_to_owner"]>;
/** `minecraft:behavior.tempt` */
export type BehaviorTempt = NonNullable<Components["minecraft:behavior.tempt"]>;
/** `minecraft:behavior.timer_flag_1` */
export type BehaviorTimerFlag1 = NonNullable<Components["minecraft:behavior.timer_flag_1"]>;
/** `minecraft:behavior.timer_flag_2` */
export type BehaviorTimerFlag2 = NonNullable<Components["minecraft:behavior.timer_flag_2"]>;
/** `minecraft:behavior.timer_flag_3` */
export type BehaviorTimerFlag3 = NonNullable<Components["minecraft:behavior.timer_flag_3"]>;
/** `minecraft:behavior.trade_interest` */
export type BehaviorTradeInterest = NonNullable<Components["minecraft:behavior.trade_interest"]>;
/** `minecraft:behavior.trade_with_player` */
export type BehaviorTradeWithPlayer = NonNullable<Components["minecraft:behavior.trade_with_player"]>;
/** `minecraft:behavior.vex_copy_owner_target` */
export type BehaviorVexCopyOwnerTarget = NonNullable<Components["minecraft:behavior.vex_copy_owner_target"]>;
/** `minecraft:behavior.vex_random_move` */
export type BehaviorVexRandomMove = NonNullable<Components["minecraft:behavior.vex_random_move"]>;
/** `minecraft:behavior.wither_random_attack_pos_goal` */
export type BehaviorWitherRandomAttackPosGoal = NonNullable<Components["minecraft:behavior.wither_random_attack_pos_goal"]>;
/** `minecraft:behavior.wither_target_highest_damage` */
export type BehaviorWitherTargetHighestDamage = NonNullable<Components["minecraft:behavior.wither_target_highest_damage"]>;
/** `minecraft:behavior.work` */
export type BehaviorWork = NonNullable<Components["minecraft:behavior.work"]>;
/** `minecraft:behavior.work_composter` */
export type BehaviorWorkComposter = NonNullable<Components["minecraft:behavior.work_composter"]>;
/** `minecraft:attack` */
export type Attack = NonNullable<Components["minecraft:attack"]>;
/** `minecraft:spell_effects` */
export type SpellEffects = NonNullable<Components["minecraft:spell_effects"]>;
/** `minecraft:strength` */
export type Strength = NonNullable<Components["minecraft:strength"]>;
/** `minecraft:addrider` */
export type AddRider = NonNullable<Components["minecraft:addrider"]>;
/** `minecraft:admire_item` */
export type AdmireItem = NonNullable<Components["minecraft:admire_item"]>;
/** `minecraft:ageable` */
export type Ageable = NonNullable<Components["minecraft:ageable"]>;
/** `minecraft:anger_level` */
export type AngerLevel = NonNullable<Components["minecraft:anger_level"]>;
/** `minecraft:angry` */
export type Angry = NonNullable<Components["minecraft:angry"]>;
/** `minecraft:annotation.break_door` */
export type AnnotationBreakDoor = NonNullable<Components["minecraft:annotation.break_door"]>;
/** `minecraft:annotation.open_door` */
export type AnnotationOpenDoor = NonNullable<Components["minecraft:annotation.open_door"]>;
/** `minecraft:area_attack` */
export type AreaAttack = NonNullable<Components["minecraft:area_attack"]>;
/** `minecraft:attack_cooldown` */
export type AttackCooldown = NonNullable<Components["minecraft:attack_cooldown"]>;
/** `minecraft:barter` */
export type Barter = NonNullable<Components["minecraft:barter"]>;
/** `minecraft:block_climber` */
export type BlockClimber = NonNullable<Components["minecraft:block_climber"]>;
/** `minecraft:block_sensor` */
export type BlockSensor = NonNullable<Components["minecraft:block_sensor"]>;
/** `minecraft:boostable` */
export type Boostable = NonNullable<Components["minecraft:boostable"]>;
/** `minecraft:boss` */
export type Boss = NonNullable<Components["minecraft:boss"]>;
/** `minecraft:break_blocks` */
export type BreakBlocks = NonNullable<Components["minecraft:break_blocks"]>;
/** `minecraft:breathable` */
export type Breathable = NonNullable<Components["minecraft:breathable"]>;
/** `minecraft:breedable` */
export type Breedable = NonNullable<Components["minecraft:breedable"]>;
/** `minecraft:bribeable` */
export type Bribeable = NonNullable<Components["minecraft:bribeable"]>;
/** `minecraft:buoyant` */
export type Buoyant = NonNullable<Components["minecraft:buoyant"]>;
/** `minecraft:burns_in_daylight` */
export type BurnsInDaylight = NonNullable<Components["minecraft:burns_in_daylight"]>;
/** `minecraft:can_join_raid` */
export type CanJoinRaid = NonNullable<Components["minecraft:can_join_raid"]>;
/** `minecraft:celebrate_hunt` */
export type CelebrateHunt = NonNullable<Components["minecraft:celebrate_hunt"]>;
/** `minecraft:collision_box` */
export type CollisionBox = NonNullable<Components["minecraft:collision_box"]>;
/** `minecraft:combat_regeneration` */
export type CombatRegeneration = NonNullable<Components["minecraft:combat_regeneration"]>;
/** `minecraft:conditional_bandwidth_optimization` */
export type ConditionalBandwidthOptimization = NonNullable<Components["minecraft:conditional_bandwidth_optimization"]>;
/** `minecraft:custom_hit_test` */
export type CustomHitTest = NonNullable<Components["minecraft:custom_hit_test"]>;
/** `minecraft:damage_over_time` */
export type DamageOverTime = NonNullable<Components["minecraft:damage_over_time"]>;
/** `minecraft:damage_sensor` */
export type DamageSensor = NonNullable<Components["minecraft:damage_sensor"]>;
/** `minecraft:despawn` */
export type Despawn = NonNullable<Components["minecraft:despawn"]>;
/** `minecraft:dimension_bound` */
export type DimensionBound = NonNullable<Components["minecraft:dimension_bound"]>;
/** `minecraft:drying_out_timer` */
export type DryingOutTimer = NonNullable<Components["minecraft:drying_out_timer"]>;
/** `minecraft:economy_trade_table` */
export type EconomyTradeTable = NonNullable<Components["minecraft:economy_trade_table"]>;
/** `minecraft:entity_sensor` */
export type EntitySensor = NonNullable<Components["minecraft:entity_sensor"]>;
/** `minecraft:environment_sensor` */
export type EnvironmentSensor = NonNullable<Components["minecraft:environment_sensor"]>;
/** `minecraft:equip_item` */
export type EquipItem = NonNullable<Components["minecraft:equip_item"]>;
/** `minecraft:equippable` */
export type Equippable = NonNullable<Components["minecraft:equippable"]>;
/** `minecraft:exhaustion_values` */
export type ExhaustionValues = NonNullable<Components["minecraft:exhaustion_values"]>;
/** `minecraft:experience_reward` */
export type ExperienceReward = NonNullable<Components["minecraft:experience_reward"]>;
/** `minecraft:explode` */
export type Explode = NonNullable<Components["minecraft:explode"]>;
/** `minecraft:flocking` */
export type Flocking = NonNullable<Components["minecraft:flocking"]>;
/** `minecraft:follow_range` */
export type FollowRange = NonNullable<Components["minecraft:follow_range"]>;
/** `minecraft:game_event_movement_tracking` */
export type GameEventMovementTracking = NonNullable<Components["minecraft:game_event_movement_tracking"]>;
/** `minecraft:genetics` */
export type Genetics = NonNullable<Components["minecraft:genetics"]>;
/** `minecraft:giveable` */
export type Giveable = NonNullable<Components["minecraft:giveable"]>;
/** `minecraft:group_size` */
export type GroupSize = NonNullable<Components["minecraft:group_size"]>;
/** `minecraft:grows_crop` */
export type GrowsCrop = NonNullable<Components["minecraft:grows_crop"]>;
/** `minecraft:healable` */
export type Healable = NonNullable<Components["minecraft:healable"]>;
/** `minecraft:health` */
export type Health = NonNullable<Components["minecraft:health"]>;
/** `minecraft:heartbeat` */
export type Heartbeat = NonNullable<Components["minecraft:heartbeat"]>;
/** `minecraft:home` */
export type Home = NonNullable<Components["minecraft:home"]>;
/** `minecraft:hurt_on_condition` */
export type HurtOnCondition = NonNullable<Components["minecraft:hurt_on_condition"]>;
/** `minecraft:inside_block_notifier` */
export type InsideBlockNotifier = NonNullable<Components["minecraft:inside_block_notifier"]>;
/** `minecraft:insomnia` */
export type Insomnia = NonNullable<Components["minecraft:insomnia"]>;
/** `minecraft:instant_despawn` */
export type InstantDespawn = NonNullable<Components["minecraft:instant_despawn"]>;
/** `minecraft:interact` */
export type Interact = NonNullable<Components["minecraft:interact"]>;
/** `minecraft:inventory` */
export type Inventory = NonNullable<Components["minecraft:inventory"]>;
/** `minecraft:item_hopper` */
export type ItemHopper = NonNullable<Components["minecraft:item_hopper"]>;
/** `minecraft:jump.dynamic` */
export type JumpDynamic = NonNullable<Components["minecraft:jump.dynamic"]>;
/** `minecraft:jump.static` */
export type JumpStatic = NonNullable<Components["minecraft:jump.static"]>;
/** `minecraft:knockback_resistance` */
export type KnockbackResistance = NonNullable<Components["minecraft:knockback_resistance"]>;
/** `minecraft:leashable` */
export type Leashable = NonNullable<Components["minecraft:leashable"]>;
/** `minecraft:looked_at` */
export type LookedAt = NonNullable<Components["minecraft:looked_at"]>;
/** `minecraft:managed_wandering_trader` */
export type ManagedWanderingTrader = NonNullable<Components["minecraft:managed_wandering_trader"]>;
/** `minecraft:mob_effect` */
export type MobEffect = NonNullable<Components["minecraft:mob_effect"]>;
/** `minecraft:mob_effect_immunity` */
export type MobEffectImmunity = NonNullable<Components["minecraft:mob_effect_immunity"]>;
/** `minecraft:movement` */
export type Movement = NonNullable<Components["minecraft:movement"]>;
/** `minecraft:movement.amphibious` */
export type MovementAmphibious = NonNullable<Components["minecraft:movement.amphibious"]>;
/** `minecraft:movement.basic` */
export type MovementBasic = NonNullable<Components["minecraft:movement.basic"]>;
/** `minecraft:movement.fly` */
export type MovementFly = NonNullable<Components["minecraft:movement.fly"]>;
/** `minecraft:movement.generic` */
export type MovementGeneric = NonNullable<Components["minecraft:movement.generic"]>;
/** `minecraft:movement.hover` */
export type MovementHover = NonNullable<Components["minecraft:movement.hover"]>;
/** `minecraft:movement.jump` */
export type MovementJump = NonNullable<Components["minecraft:movement.jump"]>;
/** `minecraft:movement.skip` */
export type MovementSkip = NonNullable<Components["minecraft:movement.skip"]>;
/** `minecraft:movement.sway` */
export type MovementSway = NonNullable<Components["minecraft:movement.sway"]>;
/** `minecraft:nameable` */
export type Nameable = NonNullable<Components["minecraft:nameable"]>;
/** `minecraft:navigation.climb` */
export type NavigationClimb = NonNullable<Components["minecraft:navigation.climb"]>;
/** `minecraft:navigation.float` */
export type NavigationFloat = NonNullable<Components["minecraft:navigation.float"]>;
/** `minecraft:navigation.fly` */
export type NavigationFly = NonNullable<Components["minecraft:navigation.fly"]>;
/** `minecraft:navigation.generic` */
export type NavigationGeneric = NonNullable<Components["minecraft:navigation.generic"]>;
/** `minecraft:navigation.hover` */
export type NavigationHover = NonNullable<Components["minecraft:navigation.hover"]>;
/** `minecraft:navigation.swim` */
export type NavigationSwim = NonNullable<Components["minecraft:navigation.swim"]>;
/** `minecraft:navigation.walk` */
export type NavigationWalk = NonNullable<Components["minecraft:navigation.walk"]>;
/** `minecraft:npc` */
export type NPC = NonNullable<Components["minecraft:npc"]>;
/** `minecraft:out_of_control` */
export type OutOfControl = NonNullable<Components["minecraft:out_of_control"]>;
/** `minecraft:peek` */
export type Peek = NonNullable<Components["minecraft:peek"]>;
/** `minecraft:persistent` */
export type Persistent = NonNullable<Components["minecraft:persistent"]>;
/** `minecraft:physics` */
export type Physics = NonNullable<Components["minecraft:physics"]>;
/** `minecraft:preferred_path` */
export type PreferredPath = NonNullable<Components["minecraft:preferred_path"]>;
/** `minecraft:projectile` */
export type Projectile = NonNullable<Components["minecraft:projectile"]>;
/** `minecraft:pushable_by_entity` */
export type PushableByEntity = NonNullable<Components["minecraft:pushable_by_entity"]>;
/** `minecraft:pushable_by_block` */
export type PushableByBlock = NonNullable<Components["minecraft:pushable_by_block"]>;
/** `minecraft:raid_trigger` */
export type RaidTrigger = NonNullable<Components["minecraft:raid_trigger"]>;
/** `minecraft:rail_movement` */
export type RailMovement = NonNullable<Components["minecraft:rail_movement"]>;
/** `minecraft:rail_sensor` */
export type RailSensor = NonNullable<Components["minecraft:rail_sensor"]>;
/** `minecraft:ravager_blocked` */
export type RavagerBlocked = NonNullable<Components["minecraft:ravager_blocked"]>;
/** `minecraft:reflect_projectiles` */
export type ReflectProjectiles = NonNullable<Components["minecraft:reflect_projectiles"]>;
/** `minecraft:rideable` */
export type Rideable = NonNullable<Components["minecraft:rideable"]>;
/** `minecraft:scale_by_age` */
export type ScaleByAge = NonNullable<Components["minecraft:scale_by_age"]>;
/** `minecraft:scheduler` */
export type Scheduler = NonNullable<Components["minecraft:scheduler"]>;
/** `minecraft:shareables` */
export type Shareables = NonNullable<Components["minecraft:shareables"]>;
/** `minecraft:shooter` */
export type Shooter = NonNullable<Components["minecraft:shooter"]>;
/** `minecraft:sittable` */
export type Sittable = NonNullable<Components["minecraft:sittable"]>;
/** `minecraft:spawn_entity` */
export type SpawnEntity = NonNullable<Components["minecraft:spawn_entity"]>;
/** `minecraft:suspect_tracking` */
export type SuspectTracking = NonNullable<Components["minecraft:suspect_tracking"]>;
/** `minecraft:tameable` */
export type Tameable = NonNullable<Components["minecraft:tameable"]>;
/** `minecraft:tamemount` */
export type TameMount = NonNullable<Components["minecraft:tamemount"]>;
/** `minecraft:target_nearby_sensor` */
export type TargetNearbySensor = NonNullable<Components["minecraft:target_nearby_sensor"]>;
/** `minecraft:teleport` */
export type Teleport = NonNullable<Components["minecraft:teleport"]>;
/** `minecraft:tick_world` */
export type TickWorld = NonNullable<Components["minecraft:tick_world"]>;
/** `minecraft:trade_table` */
export type TradeTable = NonNullable<Components["minecraft:trade_table"]>;
/** `minecraft:trail` */
export type Trail = NonNullable<Components["minecraft:trail"]>;
/** `minecraft:transformation` */
export type Transformation = NonNullable<Components["minecraft:transformation"]>;
/** `minecraft:transient` */
export type Transient = NonNullable<Components["minecraft:transient"]>;
/** `minecraft:trusting` */
export type Trusting = NonNullable<Components["minecraft:trusting"]>;
/** `minecraft:variable_max_auto_step` */
export type VariableMaxAutoStep = NonNullable<Components["minecraft:variable_max_auto_step"]>;
/** `minecraft:vibration_damper` */
export type VibrationDamper = NonNullable<Components["minecraft:vibration_damper"]>;
/** `minecraft:vibration_listener` */
export type VibrationListener = NonNullable<Components["minecraft:vibration_listener"]>;
/** `minecraft:water_movement` */
export type WaterMovement = NonNullable<Components["minecraft:water_movement"]>;
/** `minecraft:ambient_sound_interval` */
export type AmbientSoundInterval = NonNullable<Components["minecraft:ambient_sound_interval"]>;
/** `minecraft:body_rotation_blocked` */
export type BodyRotationBlocked = NonNullable<Components["minecraft:body_rotation_blocked"]>;
/** `minecraft:can_climb` */
export type CanClimb = NonNullable<Components["minecraft:can_climb"]>;
/** `minecraft:can_fly` */
export type CanFly = NonNullable<Components["minecraft:can_fly"]>;
/** `minecraft:can_power_jump` */
export type CanPowerJump = NonNullable<Components["minecraft:can_power_jump"]>;
/** `minecraft:cannot_be_attacked` */
export type CannotBeAttacked = NonNullable<Components["minecraft:cannot_be_attacked"]>;
/** `minecraft:color` */
export type Color = NonNullable<Components["minecraft:color"]>;
/** `minecraft:color2` */
export type Color2 = NonNullable<Components["minecraft:color2"]>;
/** `minecraft:default_look_angle` */
export type DefaultLookAngle = NonNullable<Components["minecraft:default_look_angle"]>;
/** `minecraft:equipment` */
export type Equipment = NonNullable<Components["minecraft:equipment"]>;
/** `minecraft:fire_immune` */
export type FireImmune = NonNullable<Components["minecraft:fire_immune"]>;
/** `minecraft:floats_in_liquid` */
export type FloatsInLiquid = NonNullable<Components["minecraft:floats_in_liquid"]>;
/** `minecraft:flying_speed` */
export type FlyingSpeed = NonNullable<Components["minecraft:flying_speed"]>;
/** `minecraft:friction_modifier` */
export type FrictionModifier = NonNullable<Components["minecraft:friction_modifier"]>;
/** `minecraft:ground_offset` */
export type GroundOffset = NonNullable<Components["minecraft:ground_offset"]>;
/** `minecraft:ignore_cannot_be_attacked` */
export type IgnoreCannotBeAttacked = NonNullable<Components["minecraft:ignore_cannot_be_attacked"]>;
/** `minecraft:input_ground_controlled` */
export type InputGroundControlled = NonNullable<Components["minecraft:input_ground_controlled"]>;
/** `minecraft:is_baby` */
export type IsBaby = NonNullable<Components["minecraft:is_baby"]>;
/** `minecraft:is_charged` */
export type IsCharged = NonNullable<Components["minecraft:is_charged"]>;
/** `minecraft:is_chested` */
export type IsChested = NonNullable<Components["minecraft:is_chested"]>;
/** `minecraft:is_dyeable` */
export type IsDyeable = NonNullable<Components["minecraft:is_dyeable"]>;
/** `minecraft:is_hidden_when_invisible` */
export type IsHiddenWhenInvisible = NonNullable<Components["minecraft:is_hidden_when_invisible"]>;
/** `minecraft:is_ignited` */
export type IsIgnited = NonNullable<Components["minecraft:is_ignited"]>;
/** `minecraft:is_illager_captain` */
export type IsIllagerCaptain = NonNullable<Components["minecraft:is_illager_captain"]>;
/** `minecraft:is_pregnant` */
export type IsPregnant = NonNullable<Components["minecraft:is_pregnant"]>;
/** `minecraft:is_saddled` */
export type IsSaddled = NonNullable<Components["minecraft:is_saddled"]>;
/** `minecraft:is_shaking` */
export type IsShaking = NonNullable<Components["minecraft:is_shaking"]>;
/** `minecraft:is_sheared` */
export type IsSheared = NonNullable<Components["minecraft:is_sheared"]>;
/** `minecraft:is_stackable` */
export type IsStackable = NonNullable<Components["minecraft:is_stackable"]>;
/** `minecraft:is_stunned` */
export type IsStunned = NonNullable<Components["minecraft:is_stunned"]>;
/** `minecraft:is_tamed` */
export type IsTamed = NonNullable<Components["minecraft:is_tamed"]>;
/** `minecraft:item_controllable` */
export type ItemControllable = NonNullable<Components["minecraft:item_controllable"]>;
/** `minecraft:loot` */
export type Loot = NonNullable<Components["minecraft:loot"]>;
/** `minecraft:mark_variant` */
export type MarkVariant = NonNullable<Components["minecraft:mark_variant"]>;
/** `minecraft:movement_sound_distance_offset` */
export type MovementSoundDistanceOffset = NonNullable<Components["minecraft:movement_sound_distance_offset"]>;
/** `minecraft:push_through` */
export type PushThrough = NonNullable<Components["minecraft:push_through"]>;
/** `minecraft:renders_when_invisible` */
export type RendersWhenInvisible = NonNullable<Components["minecraft:renders_when_invisible"]>;
/** `minecraft:scale` */
export type Scale = NonNullable<Components["minecraft:scale"]>;
/** `minecraft:skin_id` */
export type SkinID = NonNullable<Components["minecraft:skin_id"]>;
/** `minecraft:sound_volume` */
export type SoundVolume = NonNullable<Components["minecraft:sound_volume"]>;
/** `minecraft:type_family` */
export type TypeFamily = NonNullable<Components["minecraft:type_family"]>;
/** `minecraft:variant` */
export type Variant = NonNullable<Components["minecraft:variant"]>;
/** `minecraft:walk_animation_speed` */
export type WalkAnimationSpeed = NonNullable<Components["minecraft:walk_animation_speed"]>;
/** `minecraft:wants_jockey` */
export type WantsJockey = NonNullable<Components["minecraft:wants_jockey"]>;
/** `minecraft:on_death` */
export type OnDeath = NonNullable<Components["minecraft:on_death"]>;
/** `minecraft:on_friendly_anger` */
export type OnFriendlyAnger = NonNullable<Components["minecraft:on_friendly_anger"]>;
/** `minecraft:on_hurt` */
export type OnHurt = NonNullable<Components["minecraft:on_hurt"]>;
/** `minecraft:on_hurt_by_player` */
export type OnHurtByPlayer = NonNullable<Components["minecraft:on_hurt_by_player"]>;
/** `minecraft:on_ignite` */
export type OnIgnite = NonNullable<Components["minecraft:on_ignite"]>;
/** `minecraft:on_start_landing` */
export type OnStartLanding = NonNullable<Components["minecraft:on_start_landing"]>;
/** `minecraft:on_start_takeoff` */
export type OnStartTakeoff = NonNullable<Components["minecraft:on_start_takeoff"]>;
/** `minecraft:on_target_acquired` */
export type OnTargetAcquired = NonNullable<Components["minecraft:on_target_acquired"]>;
/** `minecraft:on_target_escape` */
export type OnTargetEscape = NonNullable<Components["minecraft:on_target_escape"]>;
/** `minecraft:on_wake_with_owner` */
export type OnWakeWithOwner = NonNullable<Components["minecraft:on_wake_with_owner"]>;
/** `minecraft:underwater_movement` */
export type UnderwaterMovement = NonNullable<Components["minecraft:underwater_movement"]>;
/** `minecraft:absorption` */
export type Absorption = NonNullable<Components["minecraft:absorption"]>;
/** `minecraft:air_drag_modifier` */
export type AirDragModifier = NonNullable<Components["minecraft:air_drag_modifier"]>;
/** `minecraft:apply_knockback_rules` */
export type ApplyKnockbackRules = NonNullable<Components["minecraft:apply_knockback_rules"]>;
/** `minecraft:attack_damage` */
export type AttackDamage = NonNullable<Components["minecraft:attack_damage"]>;
/** `minecraft:balloonable` */
export type Balloonable = NonNullable<Components["minecraft:balloonable"]>;
/** `minecraft:block_movement_slowdown_immunity` */
export type BlockMovementSlowdownImmunity = NonNullable<Components["minecraft:block_movement_slowdown_immunity"]>;
/** `minecraft:body_rotation_always_follows_head` */
export type BodyRotationAlwaysFollowsHead = NonNullable<Components["minecraft:body_rotation_always_follows_head"]>;
/** `minecraft:bounciness` */
export type Bounciness = NonNullable<Components["minecraft:bounciness"]>;
/** `minecraft:can_stand_on_powder_snow` */
export type CanStandOnPowderSnow = NonNullable<Components["minecraft:can_stand_on_powder_snow"]>;
/** `minecraft:dash_action` */
export type DashAction = NonNullable<Components["minecraft:dash_action"]>;
/** `minecraft:dweller` */
export type Dweller = NonNullable<Components["minecraft:dweller"]>;
/** `minecraft:fall_damage` */
export type FallDamage = NonNullable<Components["minecraft:fall_damage"]>;
/** `minecraft:hide` */
export type Hide = NonNullable<Components["minecraft:hide"]>;
/** `minecraft:horse.jump_strength` */
export type HorseJumpStrength = NonNullable<Components["minecraft:horse.jump_strength"]>;
/** `minecraft:hurt_when_wet` */
export type HurtWhenWet = NonNullable<Components["minecraft:hurt_when_wet"]>;
/** `minecraft:free_camera_controlled` */
export type FreeCameraControlled = NonNullable<Components["minecraft:free_camera_controlled"]>;
/** `minecraft:freezing_immune` */
export type FreezingImmune = NonNullable<Components["minecraft:freezing_immune"]>;
/** `minecraft:freezing_vulnerable` */
export type FreezingVulnerable = NonNullable<Components["minecraft:freezing_vulnerable"]>;
/** `minecraft:is_collidable` */
export type IsCollidable = NonNullable<Components["minecraft:is_collidable"]>;
/** `minecraft:leashable_to` */
export type LeashableTo = NonNullable<Components["minecraft:leashable_to"]>;
/** `minecraft:lava_movement` */
export type LavaMovement = NonNullable<Components["minecraft:lava_movement"]>;
/** `minecraft:luck` */
export type Luck = NonNullable<Components["minecraft:luck"]>;
/** `minecraft:movement.glide` */
export type MovementGlide = NonNullable<Components["minecraft:movement.glide"]>;
/** `minecraft:offspring` */
export type Offspring = NonNullable<Components["minecraft:offspring"]>;
/** `minecraft:on_equipment_changed` */
export type OnEquipmentChanged = NonNullable<Components["minecraft:on_equipment_changed"]>;
/** `minecraft:player.exhaustion` */
export type PlayerExhaustion = NonNullable<Components["minecraft:player.exhaustion"]>;
/** `minecraft:player.experience` */
export type PlayerExperience = NonNullable<Components["minecraft:player.experience"]>;
/** `minecraft:player.level` */
export type PlayerLevel = NonNullable<Components["minecraft:player.level"]>;
/** `minecraft:player.saturation` */
export type PlayerSaturation = NonNullable<Components["minecraft:player.saturation"]>;
/** `minecraft:rotation_axis_aligned` */
export type RotationAxisAligned = NonNullable<Components["minecraft:rotation_axis_aligned"]>;
/** `minecraft:rotation_locked_to_vehicle` */
export type RotationLockedToVehicle = NonNullable<Components["minecraft:rotation_locked_to_vehicle"]>;
/** `minecraft:remove_in_peaceful` */
export type RemoveInPeaceful = NonNullable<Components["minecraft:remove_in_peaceful"]>;
/** `minecraft:spawn_egg_interaction` */
export type SpawnEggInteraction = NonNullable<Components["minecraft:spawn_egg_interaction"]>;
/** `minecraft:spawn_on_death` */
export type SpawnOnDeath = NonNullable<Components["minecraft:spawn_on_death"]>;
/** `minecraft:trade_resupply` */
export type TradeResupply = NonNullable<Components["minecraft:trade_resupply"]>;
/** `minecraft:trust` */
export type Trust = NonNullable<Components["minecraft:trust"]>;
/** `minecraft:uses_legacy_ambient_sounds` */
export type UsesLegacyAmbientSounds = NonNullable<Components["minecraft:uses_legacy_ambient_sounds"]>;
/** `minecraft:uses_legacy_friction` */
export type UsesLegacyFriction = NonNullable<Components["minecraft:uses_legacy_friction"]>;
/** `minecraft:uses_uniform_air_drag` */
export type UsesUniformAirDrag = NonNullable<Components["minecraft:uses_uniform_air_drag"]>;
/** `minecraft:vertical_movement_action` */
export type VerticalMovementAction = NonNullable<Components["minecraft:vertical_movement_action"]>;
/** `minecraft:behavior.aquatic_charge_attack` */
export type BehaviorAquaticChargeAttack = NonNullable<Components["minecraft:behavior.aquatic_charge_attack"]>;
/** `minecraft:behavior.float_tempt` */
export type BehaviorFloatTempt = NonNullable<Components["minecraft:behavior.float_tempt"]>;
/** `minecraft:behavior.follow_target_leader` */
export type BehaviorFollowTargetLeader = NonNullable<Components["minecraft:behavior.follow_target_leader"]>;
/** `minecraft:behavior.move_towards_restriction` */
export type BehaviorMoveTowardsRestriction = NonNullable<Components["minecraft:behavior.move_towards_restriction"]>;
/** `minecraft:behavior.place_block` */
export type BehaviorPlaceBlock = NonNullable<Components["minecraft:behavior.place_block"]>;
/** `minecraft:behavior.take_block` */
export type BehaviorTakeBlock = NonNullable<Components["minecraft:behavior.take_block"]>;
/** `minecraft:behavior.target_when_pushed` */
export type BehaviorTargetWhenPushed = NonNullable<Components["minecraft:behavior.target_when_pushed"]>;
/** `minecraft:behavior.transport_items` */
export type BehaviorTransportItems = NonNullable<Components["minecraft:behavior.transport_items"]>;
/** `minecraft:behavior.use_kinetic_weapon` */
export type BehaviorUseKineticWeapon = NonNullable<Components["minecraft:behavior.use_kinetic_weapon"]>;
