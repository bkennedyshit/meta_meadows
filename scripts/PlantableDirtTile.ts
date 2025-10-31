import { Component, PropTypes, NetworkEvent, Entity, Asset, SpawnController } from 'horizon/core';

// Define the network event that will be used to communicate tool usage.
export const UseToolOnTarget = new NetworkEvent<{ toolName: string; targetEntity: Entity }>('UseToolOnTarget');

class PlantableDirtTile extends Component<typeof PlantableDirtTile> {
  static propsDefinition = {
    seedTypeToPlant: { type: PropTypes.String, default: 'carrot_seed' },
    growthTime: { type: PropTypes.Number, default: 15 },
    plantPrefab: { type: PropTypes.Asset },
  };

  // Internal state variables
  private isTilled: boolean = false;
  private isPlanted: boolean = false;
  private isEmpty: boolean = true;

  override preStart() {
    // Listen for the network-wide tool usage event.
    this.connectNetworkBroadcastEvent(UseToolOnTarget, data => {
      // Check if this dirt tile is the target of the tool usage.
      if (data.targetEntity && data.targetEntity.id === this.entity.id) {
        this.handleToolUse(data.toolName);
      }
    });
  }

  override start() {
    // The tile starts in an empty state.
  }

  private handleToolUse(toolName: string) {
    // Logic for using a shovel on an empty tile.
    if (toolName === 'shovel' && this.isEmpty) {
      this.isTilled = true;
      this.isEmpty = false;
      this.world.ui.showPopupForEveryone('Soil tilled!', 1);
      // You could also change the tile's appearance here (e.g., texture).
    }
    // Logic for planting a seed on a tilled tile.
    else if (toolName === this.props.seedTypeToPlant && this.isTilled && !this.isPlanted) {
      this.isPlanted = true;
      this.world.ui.showPopupForEveryone('Seed planted!', 1);
      this.startGrowthTimer();
    }
  }

  private async startGrowthTimer() {
    // After the growth time, spawn the plant and reset the tile.
    await this.async.setTimeout(() => {
      if (this.props.plantPrefab) {
        this.world.spawnAsset(
          this.props.plantPrefab,
          this.entity.position.get(),
          this.entity.rotation.get()
        );
      }
      this.harvest(); // Reset the tile state after the plant has grown.
    }, this.props.growthTime * 1000);
  }

  /**
   * Public function to be called when the grown plant is harvested.
   * Resets the tile to its initial state.
   */
  public harvest() {
    this.isTilled = false;
    this.isPlanted = false;
    this.isEmpty = true;
    // You might also reset the tile's appearance here.
  }
}

Component.register(PlantableDirtTile);