import * as hz from 'horizon/core';

// Define a global network event to apply damage to a player.
export const applyPlayerDamage = new hz.NetworkEvent<{ player: hz.Player, damage: number }>('applyPlayerDamage');

class PlayerHealth extends hz.Component<typeof PlayerHealth> {
  static propsDefinition = {
    maxHealth: { type: hz.PropTypes.Number, default: 100 },
    spawnPoint: { type: hz.PropTypes.Entity },
  };

  // Use a Map to store the health of each player, with the player's ID as the key.
  private playerHealthMap = new Map<number, number>();

  override preStart() {
    // Listen for players entering the world.
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerEnterWorld, (player) => {
      this.addPlayer(player);
    });

    // Listen for players leaving the world.
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerExitWorld, (player) => {
      this.removePlayer(player);
    });

    // Listen for the global damage event.
    this.connectNetworkBroadcastEvent(applyPlayerDamage, (data) => {
      if (data && data.player && typeof data.damage === 'number') {
        this.handleDamage(data.player, data.damage);
      }
    });
  }

  override start() {
    // Initialize health for any players already in the world when the script starts.
    const allPlayers = this.world.getPlayers();
    allPlayers.forEach(player => {
      this.addPlayer(player);
    });
  }

  private addPlayer(player: hz.Player) {
    if (!this.playerHealthMap.has(player.id)) {
      this.playerHealthMap.set(player.id, this.props.maxHealth);
      console.log(`Player ${player.name.get()} added with ${this.props.maxHealth} health.`);
    }
  }

  private removePlayer(player: hz.Player) {
    if (this.playerHealthMap.has(player.id)) {
      this.playerHealthMap.delete(player.id);
      console.log(`Player ${player.name.get()} removed.`);
    }
  }

  private handleDamage(player: hz.Player, damage: number) {
    if (!this.playerHealthMap.has(player.id)) return;

    let currentHealth = this.playerHealthMap.get(player.id)!;
    currentHealth -= damage;
    this.playerHealthMap.set(player.id, currentHealth);

    console.log(`Player ${player.name.get()} took ${damage} damage. New health: ${currentHealth}`);

    if (currentHealth <= 0) {
      this.respawnPlayer(player);
    }
  }

  private respawnPlayer(player: hz.Player) {
    console.log(`Player ${player.name.get()} is respawning.`);

    const spawnPointGizmo = this.props.spawnPoint?.as(hz.SpawnPointGizmo);
    if (spawnPointGizmo) {
      spawnPointGizmo.teleportPlayer(player);
    } else {
      console.warn('No spawnPoint entity assigned. Cannot respawn player.');
    }

    // Reset health after respawn.
    this.playerHealthMap.set(player.id, this.props.maxHealth);
    console.log(`Player ${player.name.get()}'s health reset to ${this.props.maxHealth}.`);
  }
}

hz.Component.register(PlayerHealth);