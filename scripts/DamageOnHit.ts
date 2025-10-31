import * as hz from 'horizon/core';

// It's assumed that a 'PlayerHealth' component exists in another script.
// We define an interface here to allow TypeScript to know about the 'applyDamage' function.
interface IPlayerHealth {
  applyDamage(damageAmount: number): void;
}

class DamageOnHit extends hz.Component<typeof DamageOnHit> {
  static propsDefinition = {
    damageAmount: { type: hz.PropTypes.Number, default: 10 },
  };

  override preStart() {
    // Connect to the collision event to detect when this entity hits another.
    this.connectCodeBlockEvent(
      this.entity,
      hz.CodeBlockEvents.OnEntityCollision,
      (collidedWith, collisionAt, normal, relativeVelocity) => {
        this.handleCollision(collidedWith);
      }
    );
  }

  // This method is required by the Component base class, but we don't need any logic in it for this script.
  override start() {}

  private handleCollision(collidedEntity: hz.Entity) {
    // Find all components on the entity that was hit.
    const components = collidedEntity.getComponents();
    
    // Iterate through the components to find one that has an 'applyDamage' function.
    for (const component of components) {
      const healthComponent = component as unknown as IPlayerHealth;
      if (typeof healthComponent.applyDamage === 'function') {
        console.log(`Dealing ${this.props.damageAmount} damage to ${collidedEntity.name.get()}`);
        healthComponent.applyDamage(this.props.damageAmount);
        // Stop after finding the first valid health component to avoid applying damage multiple times.
        break; 
      }
    }
  }
}

hz.Component.register(DamageOnHit);