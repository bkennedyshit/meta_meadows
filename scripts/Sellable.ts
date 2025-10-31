import { Component, PropTypes } from 'horizon/core';

/**
 * A simple data container component for items that can be sold.
 * It holds the item's name and its value, to be read by other scripts.
 */
class Sellable extends Component<typeof Sellable> {
  static propsDefinition = {
    // The name of the item, e.g., "Carrot" or "Gold Ore".
    itemName: { type: PropTypes.String, default: 'Carrot' },
    // The value of the item in some currency.
    itemValue: { type: PropTypes.Number, default: 10 },
  };

  // This component is a data container, so it doesn't need any active logic.
  override start() {}
}

Component.register(Sellable);