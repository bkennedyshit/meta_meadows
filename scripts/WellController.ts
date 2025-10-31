import { Component, PropTypes, Player, CodeBlockEvents, Entity } from 'horizon/core';

class WellController extends Component<typeof WellController> {
  static propsDefinition = {
    wateringCanEntity: { type: PropTypes.Entity },
  };

  override start() {
    // Listen for when a player enters the trigger area of the well.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerEnterTrigger,
      (player: Player) => {
        this.handlePlayerInteraction(player);
      }
    );
  }

  private handlePlayerInteraction(player: Player) {
    if (!this.props.wateringCanEntity) {
      console.error("Watering can entity is not set in the WellController properties.");
      return;
    }

    // Check the player's persistent variable to see what tool they are holding.
    const heldTool = this.world.persistentStorage.getPlayerVariable<string>(player, 'heldTool');

    // If the player is holding the watering can, proceed to fill it.
    if (heldTool === 'watering_can') {
      // Find the WateringCanController component on the watering can entity.
      const wateringCanComponent = this.props.wateringCanEntity
        .getComponents()
        .find(c => c.constructor.name === 'WateringCanController') as any;

      // If the component is found and has the fillWithWater function, call it.
      if (wateringCanComponent && typeof wateringCanComponent.fillWithWater === 'function') {
        wateringCanComponent.fillWithWater(player);
      } else {
        console.warn("Could not find 'WateringCanController' component or 'fillWithWater' function on the specified entity.");
      }
    } else {
      // Optionally, provide feedback if the player doesn't have the watering can.
      this.world.ui.showPopupForPlayer(player, "You need the watering can to get water.", 2);
    }
  }
}

Component.register(WellController);