import { Component, PropTypes, Player, CodeBlockEvents, Entity } from 'horizon/core';

// It's assumed a WateringCanController component exists with a 'useWater' function.
// We define an interface here for type safety when calling that function.
interface IWateringCanController {
  useWater(player: Player): boolean;
}

// It's assumed a GameManager component exists with an 'addPoints' function.
interface IGameManager {
  addPoints(player: Player, points: number): void;
}

class WaterablePlant extends Component<typeof WaterablePlant> {
  static propsDefinition = {
    basePoints: { type: PropTypes.Number, default: 5 },
    bonusPoints: { type: PropTypes.Number, default: 10 },
    regenTime: { type: PropTypes.Number, default: 30 },
    gameManager: { type: PropTypes.Entity },
    wateringCan: { type: PropTypes.Entity },
  };

  private isAvailable = true;

  override start() {
    // Listen for a player entering the plant's trigger area.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerEnterTrigger,
      (player: Player) => {
        this.handleCollection(player);
      }
    );
  }

  private handleCollection(player: Player) {
    if (!this.isAvailable) {
      return;
    }

    // Check the player's persistent variable to see if they are holding the watering can.
    const heldTool = this.world.persistentStorage.getPlayerVariable<string>(player, 'heldTool');

    if (heldTool === 'watering_can') {
      this.tryWatering(player);
    } else {
      this.collectNormally(player);
    }
  }

  private tryWatering(player: Player) {
    if (!this.props.wateringCan) {
      console.error('WateringCan entity not assigned in WaterablePlant properties.');
      return;
    }

    // Find the WateringCanController component on the watering can entity.
    const canController = this.props.wateringCan.getComponents().find(c => c.constructor.name === 'WateringCanController') as IWateringCanController | undefined;

    if (canController && typeof canController.useWater === 'function') {
      // If the can has water and it was successfully used...
      if (canController.useWater(player)) {
        const totalPoints = this.props.basePoints + this.props.bonusPoints;
        this.awardPoints(player, totalPoints);
        this.world.ui.showPopupForPlayer(player, `Watered plant! +${totalPoints} points!`, 2);
        this.startRespawnTimer();
      }
      // If useWater() returns false, it handles its own "empty" message.
    } else {
      console.warn("Could not find 'WateringCanController' component or 'useWater' function.");
    }
  }

  private collectNormally(player: Player) {
    this.awardPoints(player, this.props.basePoints);
    this.world.ui.showPopupForPlayer(player, `Collected plant! +${this.props.basePoints} points!`, 2);
    this.startRespawnTimer();
  }

  private awardPoints(player: Player, points: number) {
    if (!this.props.gameManager) {
      console.error('GameManager entity not assigned in WaterablePlant properties.');
      return;
    }

    // Find the GameManager component and call its addPoints function.
    const gameManagerComponent = this.props.gameManager.getComponents().find(c => c.constructor.name === 'SimpleGameManager') as IGameManager | undefined;
    if (gameManagerComponent && typeof gameManagerComponent.addPoints === 'function') {
      gameManagerComponent.addPoints(player, points);
    } else {
      console.warn("Could not find 'SimpleGameManager' component or 'addPoints' function.");
    }
  }

  private startRespawnTimer() {
    this.isAvailable = false;
    this.entity.visible.set(false);

    this.async.setTimeout(() => {
      this.entity.visible.set(true);
      this.isAvailable = true;
    }, this.props.regenTime * 1000);
  }
}

Component.register(WaterablePlant);