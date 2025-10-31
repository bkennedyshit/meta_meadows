import * as hz from 'horizon/core';

class SimpleGameManager extends hz.Component<typeof SimpleGameManager> {
  static propsDefinition = {
    scoreText: { type: hz.PropTypes.Entity }, // Drag a text entity here to show score
  };

  start() {
    // Initialize the player's score when they join, if it doesn't exist.
    this.connectCodeBlockEvent(this.entity, hz.CodeBlockEvents.OnPlayerEnterWorld, (player) => {
      // The server player doesn't have persistent variables, so skip it.
      if (player.id === this.world.getServerPlayer().id) {
        return;
      }
      // Check if the 'score' variable already exists for the player.
      const currentScore = this.world.persistentStorage.getPlayerVariable(player, 'score');
      if (currentScore === null) {
        // Only set to 0 if it has never been set before.
        this.world.persistentStorage.setPlayerVariable(player, 'score', 0);
      }
      this.updateScoreDisplay(player);
    });

    // Periodically update the score display for the local player.
    this.async.setInterval(() => {
      const localPlayer = this.world.getLocalPlayer();
      // Ensure we don't try to update score for the server player.
      if (localPlayer.id !== this.world.getServerPlayer().id) {
        this.updateScoreDisplay(localPlayer);
      }
    }, 1000);
  }

  private updateScoreDisplay(player: hz.Player) {
    // Do not attempt to get variables for the server player.
    if (player.id === this.world.getServerPlayer().id) {
      return;
    }
    // Only update the display for the local player to avoid conflicts and ensure each player sees their own score.
    if (player.id !== this.world.getLocalPlayer().id) {
      return;
    }

    const score = this.world.persistentStorage.getPlayerVariable<number>(player, 'score') ?? 0;
    
    if (this.props.scoreText) {
      const textGizmo = this.props.scoreText.as(hz.TextGizmo);
      if (textGizmo) {
        textGizmo.text.set(`Score: ${score}`);
      }
    }
  }

  // Call this from other scripts to add points.
  public addPoints(player: hz.Player, points: number) {
    // Do not attempt to modify variables for the server player.
    if (player.id === this.world.getServerPlayer().id) {
      return;
    }
    const currentScore = this.world.persistentStorage.getPlayerVariable<number>(player, 'score') ?? 0;
    const newScore = currentScore + points;
    this.world.persistentStorage.setPlayerVariable(player, 'score', newScore);
    
    // Show feedback and immediately update the display for the correct player.
    this.world.ui.showPopupForPlayer(player, `+${points} points! Total: ${newScore}`, 2);
    this.updateScoreDisplay(player);
  }
}

hz.Component.register(SimpleGameManager);