import { Component, CodeBlockEvents, Player } from 'horizon/core';

class CarrotTriggerScript extends Component<typeof CarrotTriggerScript> {
    start() {
        this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerEnterTrigger, (player: Player) => {
            player.showToastMessage("+1 Carrot! (Totally real)");
        });
    }
}

Component.register(CarrotTriggerScript);