import * as hz from 'horizon/core';

class ToolResourceTrigger extends hz.Component<typeof ToolResourceTrigger> {
  static propsDefinition = {
    scoreValue: { type: hz.PropTypes.Number, default: 10 },
    regenTime: { type: hz.PropTypes.Number, default: 15.0 },
    resourceName: { type: hz.PropTypes.String, default: "resource" },
    requiredToolName: { type: hz.PropTypes.String, default: "pickaxe" },
    gameManager: { type: hz.PropTypes.Entity },
  };

  private onCooldown = false;

  start() {
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerEnterTrigger, this.onTriggerEnter.bind(this));
  }

  private onTriggerEnter(player: hz.Player) {
    if (this.onCooldown) {
      return;
    }

    // Check if the player is holding the required tool
    const heldTool = this.world.persistentStorage.getPlayerVariable<string>(player, 'heldTool');

    if (heldTool === this.props.requiredToolName) {
      this.collectResource(player);
    } else {
      // Show a popup message if the wrong tool is held
      this.world.ui.showPopupForPlayer(player, `You need a ${this.props.requiredToolName} to mine this!`, 2);
    }
  }

  private collectResource(player: hz.Player) {
    this.onCooldown = true;

    // Add points via the GameManager
    if (this.props.gameManager) {
      const gameManagerComponent = this.props.gameManager.getComponents().find(c => c.constructor.name === 'SimpleGameManager') as any;
      if (gameManagerComponent && gameManagerComponent.addPoints) {
        gameManagerComponent.addPoints(player, this.props.scoreValue!);
      }
    }

    // Hide the resource
    this.entity.visible.set(false);

    // Start the respawn timer
    this.async.setTimeout(() => {
      this.entity.visible.set(true);
      this.onCooldown = false;
    }, this.props.regenTime! * 1000);
  }
}

hz.Component.register(ToolResourceTrigger);