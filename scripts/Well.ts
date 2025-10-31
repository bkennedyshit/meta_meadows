import * as hz from 'horizon/core';

class WellWater extends hz.Component<typeof WellWater> {
  static propsDefinition = {
    wateringCanEntity: { type: hz.PropTypes.Entity },
  };

  private heldEntities = new Map<hz.Player, hz.Entity | null>();

  start() {
    // Make the well water entity interactable, but not grabbable
    this.entity.interactionMode.set(hz.EntityInteractionMode.Physics);

    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerEnterTrigger, this.onUse.bind(this));
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnGrabStart, this.onGrabStart.bind(this));
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnGrabEnd, this.onGrabEnd.bind(this));
  }

  private onUse(player: hz.Player) {
    // When player interacts with the well, check if they're holding the watering can
    const heldEntity = this.heldEntities.get(player);
    if (heldEntity && heldEntity.id === this.props.wateringCanEntity?.id) {
      this.world.persistentStorage.setPlayerVariable(player, 'can_has_water', true);
      this.world.ui.showPopupForPlayer(player, 'Filled the can with water!', 2);
    } else {
      this.world.ui.showPopupForPlayer(player, 'You need to hold the watering can!', 2);
    }
  }

  private onGrabStart(isRightHand: boolean, player: hz.Player) {
    const hand = isRightHand ? player.rightHand : player.leftHand;
    const grabbedEntity = hand.position.get();
    const nearestEntity = this.getNearestGrabbableEntity(grabbedEntity);
    this.heldEntities.set(player, nearestEntity);
  }

  private onGrabEnd(player: hz.Player) {
    this.heldEntities.set(player, null);
  }

  private getNearestGrabbableEntity(position: hz.Vec3): hz.Entity | null {
    // This is a simplified implementation and may not be accurate in all cases.
    // A more robust solution would involve raycasting or other methods to detect the grabbed entity.
    const entities = this.world.getEntitiesWithTags(['grabbable']);
    let nearestEntity: hz.Entity | null = null;
    let minDistance = Infinity;
    for (const entity of entities) {
      const distance = entity.position.get().distance(position);
      if (distance < minDistance) {
        minDistance = distance;
        nearestEntity = entity;
      }
    }
    return nearestEntity;
  }
}

hz.Component.register(WellWater);