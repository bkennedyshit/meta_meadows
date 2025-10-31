import * as hz from 'horizon/core';

class ResourceTrigger extends hz.Component<typeof ResourceTrigger> {
  static propsDefinition = {
    scoreValue: { type: hz.PropTypes.Number, default: 5 },
    regenTime: { type: hz.PropTypes.Number, default: 30.0 },
    resourceName: { type: hz.PropTypes.String, default: "carrot" }
  };

  private onCooldown = false;

  start() {
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerEnterTrigger, this.onTrigger.bind(this));
    this.entity.interactionMode.set(hz.EntityInteractionMode.Grabbable); // Make the entity interactable
  }

  private onTrigger(player: hz.Player) {
    if (this.onCooldown) return;
    this.onCooldown = true;

    // Update score
    const currentScore = this.world.persistentStorage.getPlayerVariable<number>(player, 'score') ?? 0;
    const newScore = currentScore + this.props.scoreValue!;
    this.world.persistentStorage.setPlayerVariable(player, 'score', newScore);

    // Feedback
    this.world.ui.showPopupForPlayer(player, `+${this.props.scoreValue!} ${this.props.resourceName!} points!`, 1);

    // Hide object
    this.entity.visible.set(false);

    // Respawn
    this.async.setTimeout(() => {
      this.onCooldown = false;
      this.entity.visible.set(true);
    }, this.props.regenTime! * 1000);
  }
}

hz.Component.register(ResourceTrigger);