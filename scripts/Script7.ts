import { Component, PropTypes, Player, CodeBlockEvents, EntityInteractionMode, RaycastGizmo, NetworkEvent, Entity, RaycastTargetType } from 'horizon/core';

// Define the network event that will be broadcast when a tool is used on a target.
export const UseToolOnTarget = new NetworkEvent<{ toolName: string; targetEntity: Entity }>('UseToolOnTarget');

class ToolController extends Component<typeof ToolController> {
  static propsDefinition = {
    toolName: { type: PropTypes.String, default: 'tool' },
    raycastGizmo: { type: PropTypes.Entity },
  };

  private isHeld = false;
  private holdingPlayer: Player | null = null;
  private raycast: RaycastGizmo | null = null;

  override start() {
    // Make the tool grabbable
    this.entity.interactionMode.set(EntityInteractionMode.Grabbable);

    // Get the raycast gizmo from properties
    if (this.props.raycastGizmo) {
      this.raycast = this.props.raycastGizmo.as(RaycastGizmo);
    }

    // Connect grab and release events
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

    // Connect the trigger press event for using the tool (VR)
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnIndexTriggerDown,
      (player: Player) => {
        this.onUseTool(player);
      }
    );

    // Connect the action press event for using the tool (PC - 'E' key)
    // Note: OnPlayerAction is not a built-in CodeBlockEvent. 
    // A common approach is to use a trigger gizmo for PC interaction.
    // Assuming OnEntityEnterTrigger is used for PC interaction.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerEnterTrigger,
      (player: Player) => {
        // This simulates a PC player pressing 'E' when near an object.
        // We only want this to fire if the player is holding the tool.
        if (this.isHeld && this.holdingPlayer?.id === player.id) {
          this.onUseTool(player);
        }
      }
    );
  }

  private onGrab(player: Player) {
    this.isHeld = true;
    this.holdingPlayer = player;
    // Set a persistent variable to identify the tool being held.
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', this.props.toolName);
  }

  private onRelease(player: Player) {
    this.isHeld = false;
    this.holdingPlayer = null;
    // Clear the persistent variable when the tool is dropped.
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', '');
  }

  private onUseTool(player: Player) {
    // Only perform the action if the tool is being held by the player who initiated the action.
    if (!this.isHeld || player.id !== this.holdingPlayer?.id || !this.raycast) {
      return;
    }

    // Perform a raycast from the player's hand (VR) or camera (PC).
    const hand = player.rightHand; // Assuming right hand for simplicity
    const rayOrigin = hand.position.get();
    const rayDirection = hand.forward.get();

    const hit = this.raycast.raycast(rayOrigin, rayDirection, { maxDistance: 2 });

    // If the raycast hits an entity, broadcast the UseToolOnTarget event.
    if (hit && hit.targetType === RaycastTargetType.Entity) {
      const targetEntity = hit.target as Entity;
      this.sendNetworkBroadcastEvent(UseToolOnTarget, {
        toolName: this.props.toolName,
        targetEntity: targetEntity,
      });
    }
  }
}

Component.register(ToolController);