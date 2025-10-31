import { Component, PropTypes, Player, CodeBlockEvents, EntityInteractionMode, RaycastGizmo, NetworkEvent, Entity, RaycastTargetType, Vec3, PlayerDeviceType } from 'horizon/core';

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
    this.entity.interactionMode.set(EntityInteractionMode.Grabbable);

    if (this.props.raycastGizmo) {
      this.raycast = this.props.raycastGizmo.as(RaycastGizmo);
    } else {
      console.warn(`ToolController on entity '${this.entity.name.get()}' is missing a RaycastGizmo property.`);
    }

    // Connect grab/release events to manage the holding state.
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabStart, (isRightHand: boolean, player: Player) => this.onGrab(player));
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabEnd, (player: Player) => this.onRelease(player));

    // Connect VR-specific input (index trigger).
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnIndexTriggerDown, (player: Player) => this.handleUseAction(player));
    
    // Connect PC/Mobile specific input.
    // OnPlayerAction is not a built-in event. The common pattern is to use a trigger on the tool.
    // This simulates the 'E' key press or mobile tap when the player is close enough to interact.
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerEnterTrigger, (player: Player) => {
        // Only trigger the action for non-VR players who are holding the tool.
        if (player.deviceType.get() !== PlayerDeviceType.VR) {
            this.handleUseAction(player);
        }
    });
  }

  private onGrab(player: Player) {
    this.isHeld = true;
    this.holdingPlayer = player;
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', this.props.toolName);
  }

  private onRelease(player: Player) {
    this.isHeld = false;
    this.holdingPlayer = null;
    this.world.persistentStorage.setPlayerVariable(player, 'heldTool', '');
  }

  private handleUseAction(player: Player) {
    if (!this.isHeld || !this.raycast || this.holdingPlayer?.id !== player.id) {
      return;
    }

    const deviceType = player.deviceType.get();
    let rayOrigin: Vec3;
    let rayDirection: Vec3;

    // Determine the raycast origin based on the player's device type.
    if (deviceType === PlayerDeviceType.VR) {
      // VR players aim with their hands.
      const hand = player.rightHand; // Assuming right hand for simplicity.
      rayOrigin = hand.position.get();
      rayDirection = hand.forward.get();
    } else {
      // PC and Mobile players aim with their camera/view.
      rayOrigin = player.head.position.get();
      rayDirection = player.head.forward.get();
    }

    this.performRaycastAndSendEvent(rayOrigin, rayDirection);
  }

  private performRaycastAndSendEvent(origin: Vec3, direction: Vec3) {
    const hit = this.raycast!.raycast(origin, direction, { maxDistance: 3 });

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