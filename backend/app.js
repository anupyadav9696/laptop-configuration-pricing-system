// This is the main file of our backend.
// All routes are written directly here


const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");
const auth = require("./middleware/auth");

const User = require("./models/User");
const Component = require("./models/Component");
const Configuration = require("./models/Configuration");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// list of categories a configuration needs, used to loop while
// calculating price and building the snapshot
const categoryList = [
  "processor",
  "ram",
  "storage",
  "graphicsCard",
  "display",
  "battery",
  "keyboard",
  "operatingSystem",
];

// ------------------ AUTH ------------------

// simple login route, no registration
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(200).json({ email: user.email, token: token });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong during login" });
  }
});

// ------------------ COMPONENTS ------------------

// get all components
app.get("/components", auth, async (req, res) => {
  try {
    const components = await Component.find().sort({ category: 1, name: 1 });
    res.status(200).json(components);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch components" });
  }
});

// add a new component
app.post("/components", auth, async (req, res) => {
  try {
    const { name, category, price } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ message: "Name, category and price are required" });
    }

    if (price < 0) {
      return res.status(400).json({ message: "Price cannot be negative" });
    }

    const component = await Component.create({ name, category, price });
    res.status(201).json(component);
  } catch (error) {
    res.status(500).json({ message: "Could not create component" });
  }
});

// update an existing component
app.put("/components/:id", auth, async (req, res) => {
  try {
    const { name, category, price } = req.body;

    const component = await Component.findById(req.params.id);

    if (!component) {
      return res.status(404).json({ message: "Component not found" });
    }

    if (price !== undefined && price < 0) {
      return res.status(400).json({ message: "Price cannot be negative" });
    }

    component.name = name || component.name;
    component.category = category || component.category;
    component.price = price !== undefined ? price : component.price;

    const updatedComponent = await component.save();
    res.status(200).json(updatedComponent);
  } catch (error) {
    res.status(500).json({ message: "Could not update component" });
  }
});

// delete a component
app.delete("/components/:id", auth, async (req, res) => {
  try {
    const component = await Component.findById(req.params.id);

    if (!component) {
      return res.status(404).json({ message: "Component not found" });
    }

    await component.deleteOne();
    res.status(200).json({ message: "Component deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete component" });
  }
});

// ------------------ CONFIGURATIONS ------------------

// IMPORTANT: this search route is written before "/configurations/:id"
// otherwise express would treat "search" as an id value
app.get("/configurations/search", auth, async (req, res) => {
  try {
    const { name, processor, ram, date } = req.query;

    const filter = {};

    if (name) {
      filter.configurationName = { $regex: name, $options: "i" };
    }

    if (processor) {
      filter["historicalPriceSnapshot.processor.name"] = { $regex: processor, $options: "i" };
    }

    if (ram) {
      filter["historicalPriceSnapshot.ram.name"] = { $regex: ram, $options: "i" };
    }

    if (date) {
      const startOfDay = new Date(date);
      const endOfDay = new Date(date);
      endOfDay.setDate(endOfDay.getDate() + 1);
      filter.createdAt = { $gte: startOfDay, $lt: endOfDay };
    }

    const configurations = await Configuration.find(filter).sort({ createdAt: -1 });
    res.status(200).json(configurations);
  } catch (error) {
    res.status(500).json({ message: "Search failed" });
  }
});

// get all saved configurations
app.get("/configurations", auth, async (req, res) => {
  try {
    const configurations = await Configuration.find().sort({ createdAt: -1 });
    res.status(200).json(configurations);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch configurations" });
  }
});

// get a single configuration by id
app.get("/configurations/:id", auth, async (req, res) => {
  try {
    const configuration = await Configuration.findById(req.params.id);

    if (!configuration) {
      return res.status(404).json({ message: "Configuration not found" });
    }

    res.status(200).json(configuration);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch configuration" });
  }
});

// create a new configuration
// this is where we calculate the total price and build the price snapshot
app.post("/configurations", auth, async (req, res) => {
  try {
    const { configurationName, selectedComponents } = req.body;

    if (!configurationName) {
      return res.status(400).json({ message: "Configuration name is required" });
    }

    if (!selectedComponents) {
      return res.status(400).json({ message: "Please select all components" });
    }

    const finalSelectedComponents = {};
    const historicalPriceSnapshot = {};
    let totalPrice = 0;

    // go through each category one by one and fetch the component
    // the user picked, then add its price to the total
    for (let i = 0; i < categoryList.length; i++) {
      const field = categoryList[i];
      const componentId = selectedComponents[field];

      if (!componentId) {
        return res.status(400).json({ message: field + " is required" });
      }

      const component = await Component.findById(componentId);

      if (!component) {
        return res.status(400).json({ message: "Selected component not found for " + field });
      }

      finalSelectedComponents[field] = component._id;
      historicalPriceSnapshot[field] = {
        name: component.name,
        price: component.price,
      };
      totalPrice = totalPrice + component.price;
    }

    const configuration = await Configuration.create({
      configurationName,
      selectedComponents: finalSelectedComponents,
      historicalPriceSnapshot,
      totalPrice,
    });

    res.status(201).json(configuration);
  } catch (error) {
    res.status(500).json({ message: "Could not save configuration" });
  }
});

// update an existing configuration
// if selectedComponents is sent, we recalculate the snapshot using
// current prices, this becomes the new historical snapshot from now on
app.put("/configurations/:id", auth, async (req, res) => {
  try {
    const { configurationName, selectedComponents } = req.body;

    const configuration = await Configuration.findById(req.params.id);

    if (!configuration) {
      return res.status(404).json({ message: "Configuration not found" });
    }

    if (configurationName) {
      configuration.configurationName = configurationName;
    }

    if (selectedComponents) {
      const finalSelectedComponents = {};
      const historicalPriceSnapshot = {};
      let totalPrice = 0;

      for (let i = 0; i < categoryList.length; i++) {
        const field = categoryList[i];
        const componentId = selectedComponents[field];

        if (!componentId) {
          return res.status(400).json({ message: field + " is required" });
        }

        const component = await Component.findById(componentId);

        if (!component) {
          return res.status(400).json({ message: "Selected component not found for " + field });
        }

        finalSelectedComponents[field] = component._id;
        historicalPriceSnapshot[field] = {
          name: component.name,
          price: component.price,
        };
        totalPrice = totalPrice + component.price;
      }

      configuration.selectedComponents = finalSelectedComponents;
      configuration.historicalPriceSnapshot = historicalPriceSnapshot;
      configuration.totalPrice = totalPrice;
    }

    const updatedConfiguration = await configuration.save();
    res.status(200).json(updatedConfiguration);
  } catch (error) {
    res.status(500).json({ message: "Could not update configuration" });
  }
});

// basic route to check if server is running
app.get("/", (req, res) => {
  res.send("Laptop Configuration and Pricing Management System API is running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server is running on port " + PORT);
});
