import * as hz from 'horizon/core';

class GrabbablePyramid extends hz.Component<typeof GrabbablePyramid> {
  static propsDefinition = {};

  start() {
    // Ensure the entity is grabbable
    this.entity.interactionMode.set(hz.EntityInteractionMode.Grabbable);
  }
}

hz.Component.register(GrabbablePyramid);