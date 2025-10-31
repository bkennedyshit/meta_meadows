import * as hz from 'horizon/core';

class SimplePlant extends hz.Component<typeof SimplePlant> {
  static propsDefinition = {
    pointsValue: { type: hz.PropTypes.Number, default: 10 },
    respawnTime: { type: hz.PropTypes.Number, default: 5.0 }, // seconds
    gameManager: { type: hz.PropTypes.Entity }, // Drag your GameManager entity here
  };

  private isAvailable = true;

  start() {
    // Make the plant interactable
    this.entity.interactionMode.set(hz.EntityInteractionMode.Grabbable);
    
    // When player gets close to plant, they collect it
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerEnterTrigger, (player: hz.Player) => {
      this.collectPlant(player);
    });

    // Alternative: when player grabs the plant
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnGrabStart, (isRightHand: boolean, player: hz.Player) => {
      this.collectPlant(player);
    });
  }

  private collectPlant(player: hz.Player) {
    if (!this.isAvailable) return;
    
    this.isAvailable = false;
    
    // Add points through game manager
    if (this.props.gameManager) {
      // Find the component on the gameManager entity and call its public function
      const gameManagerComponent = this.props.gameManager.getComponents().find(c => c.constructor.name === 'SimpleGameManager') as any;
      if (gameManagerComponent && gameManagerComponent.addPoints) {
        gameManagerComponent.addPoints(player, this.props.pointsValue!);
      }
    }
    
    // Hide the plant
    this.entity.visible.set(false);
    
    // Show collection feedback
    this.world.ui.showPopupForPlayer(player, `Collected plant! +${this.props.pointsValue!} points`, 1.5);
    
    // Respawn after delay
    this.async.setTimeout(() => {
      this.entity.visible.set(true);
      this.isAvailable = true;
    }, this.props.respawnTime! * 1000);
  }
}

hz.Component.register(SimplePlant);