import { Component, PropTypes, Player, CodeBlockEvents, EntityInteractionMode } from 'horizon/core';

class ToolPickup extends Component<typeof ToolPickup> {
  static propsDefinition = {
    toolName: { type: PropTypes.String, default: 'pickaxe' },
  };

  override start() {
    // Make the entity grabbable so players can pick it up.
    this.entity.interactionMode.set(EntityInteractionMode.Grabbable);

    // Connect to the grab and release events for this entity.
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
    // When the player grabs the tool, set a persistent variable to identify the tool.
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', this.props.toolName);
    this.world.ui.showPopupForPlayer(player, `Equipped ${this.props.toolName}!`, 2);
  }

  private onRelease(player: Player) {
    // When the player drops the tool, clear the persistent variable.
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', '');
    this.world.ui.showPopupForPlayer(player, `Unequipped ${this.props.toolName}.`, 2);
  }
}

Component.register(ToolPickup);