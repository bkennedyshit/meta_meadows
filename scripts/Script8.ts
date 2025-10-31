import { Component, PropTypes, Player, CodeBlockEvents, EntityInteractionMode, RaycastGizmo, NetworkEvent, Entity, RaycastTargetType, PlayerDeviceType, Vec3 } from 'horizon/core';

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
    }

    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabStart, (isRightHand: boolean, player: Player) => this.onGrab(player));
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabEnd, (player: Player) => this.onRelease(player));
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnIndexTriggerDown, (player: Player) => this.onUseToolVR(player));
    
    // OnPlayerAction is not a built-in event. A common pattern for PC/Mobile interaction is to use a trigger.
    // Assuming a trigger is set up on the tool for this purpose.
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerEnterTrigger, (player: Player) => this.onUseToolNonVR(player));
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

  private onUseToolVR(player: Player) {
    if (!this.isHeld || player.id !== this.holdingPlayer?.id || !this.raycast) {
      return;
    }
    // For VR, raycast from the player's hand
    const hand = player.rightHand;
    const rayOrigin = hand.position.get();
    const rayDirection = hand.forward.get();
    this.performRaycastAndSendEvent(rayOrigin, rayDirection);
  }

  private onUseToolNonVR(player: Player) {
    if (!this.isHeld || player.id !== this.holdingPlayer?.id || !this.raycast) {
      return;
    }
    // For PC/Mobile, raycast from the player's camera/head
    const rayOrigin = player.head.position.get();
    const rayDirection = player.head.forward.get();
    this.performRaycastAndSendEvent(rayOrigin, rayDirection);
  }

  private performRaycastAndSendEvent(origin: Vec3, direction: Vec3) {
    const hit = this.raycast!.raycast(origin, direction, { maxDistance: 2 });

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