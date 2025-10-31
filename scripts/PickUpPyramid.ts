import * as hz from 'horizon/core';

class PickUpPyramid extends hz.Component<typeof PickUpPyramid> {
  static propsDefinition = {
    pyramid: { type: hz.PropTypes.Entity },
  };

  start() {
    // Get the pyramid entity
    const pyramidEntity = this.props.pyramid!.as(hz.GrabbableEntity);

    // Make the pyramid grabbable
    pyramidEntity.interactionMode.set(hz.EntityInteractionMode.Grabbable);
  }
}

hz.Component.register(PickUpPyramid);