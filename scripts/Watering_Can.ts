import * as hz from 'horizon/core';

class WateringCan extends hz.Component<typeof WateringCan> {
  static propsDefinition = {
    bonusPoints: { type: hz.PropTypes.Number, default: 5 },
    gameManager: { type: hz.PropTypes.Entity },
  };

  start() {
    // Make the entity grabbable
    this.entity.interactionMode.set(hz.EntityInteractionMode.Grabbable);

    // Track when player picks up/drops the watering can
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnGrabStart, (isRightHand, player) => {
      this.world.persistentStorage.setPlayerVariable(player, 'has_watering_can', true);
      this.world.ui.showPopupForPlayer(player, 'Picked up watering can! Plants give bonus points now!', 2);
    });

    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnGrabEnd, (player) => {
      this.world.persistentStorage.setPlayerVariable(player, 'has_watering_can', false);
      this.world.ui.showPopupForPlayer(player, 'Dropped watering can.', 1);
    });
  }

  // Other scripts can check if player has watering can for bonus points
  public static playerHasWateringCan(world: hz.World, player: hz.Player): boolean {
    return world.persistentStorage.getPlayerVariable(player, 'has_watering_can') || false;
  }
}

hz.Component.register(WateringCan);