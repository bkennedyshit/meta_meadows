import * as hz from 'horizon/core';

class ScoreDisplay extends hz.Component<typeof ScoreDisplay> {
  static propsDefinition = {};

  start() {
    // Update score display every 2 seconds
    this.async.setInterval(() => {
      this.updateDisplay();
    }, 2000);
  }

  private updateDisplay() {
    const players = this.world.getPlayers();
    let scoreText = "";

    players.forEach(player => {
      const score = this.world.persistentStorage.getPlayerVariable(player, 'score') || 0;
      scoreText += `${player.name.get()}: ${score} points\n`;
    });

    // Update the text gizmo to show all scores
    const textGizmo = this.entity.as(hz.TextGizmo);
    if (textGizmo) {
      textGizmo.text.set(scoreText);
    }
  }
}

hz.Component.register(ScoreDisplay);