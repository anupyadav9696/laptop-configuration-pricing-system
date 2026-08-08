// component model
// stores one part like a processor, ram, storage etc

const mongoose = require("mongoose");

const componentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: [
      "Processor",
      "RAM",
      "Storage",
      "Graphics Card",
      "Display",
      "Battery",
      "Keyboard",
      "Operating System",
    ],
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
});

module.exports = mongoose.model("Component", componentSchema);
