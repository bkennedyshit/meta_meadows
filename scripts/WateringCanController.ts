import { Component, PropTypes, Player, CodeBlockEvents, EntityInteractionMode } from 'horizon/core';

class WateringCanController extends Component<typeof WateringCanController> {
  static propsDefinition = {
    toolName: { type: PropTypes.String, default: 'watering_can' },
    waterCapacity: { type: PropTypes.Number, default: 3 },
    bonusPoints: { type: PropTypes.Number, default: 5 },
  };

  override start() {
    // Make the watering can grabbable
    this.entity.interactionMode.set(EntityInteractionMode.Grabbable);

    // Listen for grab and release events
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnGrabStart,
      (isRightHand: boolean, player: Player) => {
        this.onGrab(player);
      }
    );

    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnGrabEnd,
      (player: Player) => {
        this.onRelease(player);
      }
    );
  }

  private onGrab(player: Player) {
    // Set the player variable to indicate they are holding this tool
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', this.props.toolName);
  }

  private onRelease(player: Player) {
    // Clear the player variable when the tool is released
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', '');
  }

  /**
   * Fills the watering can to its maximum capacity.
   * This function is public and can be called from other scripts.
   */
  public fillWithWater(player: Player) {
    this.world.persistentStorage.setPlayerVariable(player, 'wateringCanUses', this.props.waterCapacity);
    this.world.persistentStorage.setPlayerVariable(player, 'hasWater', true);
    this.world.ui.showPopupForPlayer(player, 'Watering can filled!', 2);
  }

  /**
   * Uses one charge of water from the can.
   * Returns true if water was used, false if the can was empty.
   */
  public useWater(player: Player): boolean {
    let uses = this.world.persistentStorage.getPlayerVariable<number>(player, 'wateringCanUses') ?? 0;

    if (uses > 0) {
      uses--;
      this.world.persistentStorage.setPlayerVariable(player, 'wateringCanUses', uses);
      if (uses === 0) {
        this.world.persistentStorage.setPlayerVariable(player, 'hasWater', false);
      }
      return true;
    } else {
      this.world.ui.showPopupForPlayer(player, 'Watering can is empty! Go to the well.', 2);
      return false;
    }
  }
}

Component.register(WateringCanController);