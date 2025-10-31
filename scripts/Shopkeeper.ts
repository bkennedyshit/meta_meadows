import { Component, PropTypes, Entity, Player, CodeBlockEvents } from 'horizon/core';

// It's assumed a 'Sellable' component exists with an 'itemValue' property.
// We define an interface here for type safety when accessing that property.
interface ISellable {
  props: {
    itemValue: number;
    itemName: string;
  };
}

// It's assumed a 'SimpleGameManager' component exists with an 'addPoints' function.
interface IGameManager {
  addPoints(player: Player, points: number): void;
}

class Shopkeeper extends Component<typeof Shopkeeper> {
  static propsDefinition = {
    gameManager: { type: PropTypes.Entity },
  };

  override start() {
    // Make the NPC entity a trigger to detect when items are brought to it.
    this.entity.collidable.set(true);

    // Listen for when an entity enters the trigger zone.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnEntityEnterTrigger,
      (enteredEntity: Entity) => {
        this.handleItemSale(enteredEntity);
      }
    );
  }

  private handleItemSale(item: Entity) {
    // Check if the entered entity is grabbable.
    if (item.interactionMode.get() !== 'Grabbable' && item.interactionMode.get() !== 'Both') {
      return;
    }

    // Check if the item has a 'Sellable' component.
    const sellableComponent = item.getComponents().find(c => c.constructor.name === 'Sellable') as ISellable | undefined;

    if (sellableComponent) {
      const itemValue = sellableComponent.props.itemValue;
      const itemName = sellableComponent.props.itemName;

      // Find the player who is holding the item (closest player).
      const holdingPlayer = this.findClosestPlayer(item);

      if (holdingPlayer && this.props.gameManager) {
        // Find the GameManager component to award points.
        const gameManagerComponent = this.props.gameManager.getComponents().find(c => c.constructor.name === 'SimpleGameManager') as IGameManager | undefined;

        if (gameManagerComponent && typeof gameManagerComponent.addPoints === 'function') {
          // Award points to the player.
          gameManagerComponent.addPoints(holdingPlayer, itemValue);

          // Show a confirmation popup to the player.
          this.world.ui.showPopupForPlayer(holdingPlayer, `Thanks for the ${itemName}! +${itemValue} points!`, 2);

          // Disable the sold item.
          item.visible.set(false);
          item.collidable.set(false);
          // Alternatively, to delete permanently: this.world.deleteAsset(item);
        }
      }
    }
  }

  private findClosestPlayer(item: Entity): Player | null {
    const players = this.world.getPlayers();
    if (players.length === 0) {
      return null;
    }

    let closestPlayer: Player | null = null;
    let minDistance = Infinity;

    for (const player of players) {
      const distance = player.position.get().distanceSquared(item.position.get());
      if (distance < minDistance) {
        minDistance = distance;
        closestPlayer = player;
      }
    }

    // Only consider the player if they are very close to the item.
    if (minDistance < 4) { // 2 meters radius (distanceSquared)
      return closestPlayer;
    }

    return null;
  }
}

Component.register(Shopkeeper);