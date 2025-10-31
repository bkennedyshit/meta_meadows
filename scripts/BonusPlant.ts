import * as hz from 'horizon/core';

class BonusPlant extends hz.Component<typeof BonusPlant> {
  static propsDefinition = {
    basePoints: { type: hz.PropTypes.Number, default: 10 },
    bonusPoints: { type: hz.PropTypes.Number, default: 15 }, // Extra points with watering can
    respawnTime: { type: hz.PropTypes.Number, default: 8.0 },
    gameManager: { type: hz.PropTypes.Entity },
  };

  private isAvailable = true;

  start() {
    this.entity.interactionMode.set(hz.EntityInteractionMode.Grabbable);
    
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerEnterTrigger, (player: hz.Player) => {
      this.collectPlant(player);
    });

    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnGrabStart, (isRightHand: boolean, player: hz.Player) => {
      this.collectPlant(player);
    });
  }

  private collectPlant(player: hz.Player) {
    if (!this.isAvailable) return;
    
    this.isAvailable = false;
    
    // Check if player has watering can for bonus
    const hasWateringCan = this.world.persistentStorage.getPlayerVariable(player, 'has_watering_can') || false;
    const points = hasWateringCan ? this.props.bonusPoints! : this.props.basePoints!;
    
    // Add points through game manager
    if (this.props.gameManager) {
      const gameManagerComponent = this.props.gameManager.getComponents().find(c => c.constructor.name === 'SimpleGameManager') as any;
      if (gameManagerComponent && gameManagerComponent.addPoints) {
        gameManagerComponent.addPoints(player, points);
      }
    }
    
    // Hide the plant
    this.entity.visible.set(false);
    
    // Show appropriate feedback
    const message = hasWateringCan 
      ? `Watered plant! BONUS +${points} points!` 
      : `Collected plant! +${points} points`;
    this.world.ui.showPopupForPlayer(player, message, 2);
    
    // Respawn after delay
    this.async.setTimeout(() => {
      this.entity.visible.set(true);
      this.isAvailable = true;
    }, this.props.respawnTime! * 1000);
  }
}

hz.Component.register(BonusPlant);