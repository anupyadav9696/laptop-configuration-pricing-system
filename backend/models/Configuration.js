// configuration model
// stores a saved laptop configuration
//
// selectedComponents keeps the component ids that were picked
// historicalPriceSnapshot keeps the name and price of every component
// AT THE TIME the configuration was saved, so if the price of a
// component changes later, this old configuration still shows the
// old price

const mongoose = require("mongoose");

const snapshotItem = {
  name: { type: String, required: true },
  price: { type: Number, required: true },
};

const configurationSchema = new mongoose.Schema(
  {
    configurationName: {
      type: String,
      required: true,
    },
    selectedComponents: {
      processor: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
      ram: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
      storage: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
      graphicsCard: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
      display: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
      battery: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
      keyboard: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
      operatingSystem: { type: mongoose.Schema.Types.ObjectId, ref: "Component", required: true },
    },
    historicalPriceSnapshot: {
      processor: snapshotItem,
      ram: snapshotItem,
      storage: snapshotItem,
      graphicsCard: snapshotItem,
      display: snapshotItem,
      battery: snapshotItem,
      keyboard: snapshotItem,
      operatingSystem: snapshotItem,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true, // gives us createdAt automatically
  }
);

module.exports = mongoose.model("Configuration", configurationSchema);
