const mongoose = require("mongoose");
import config from "../config";
require("dotenv").config();

const DB_URI = process.env.MONGODB_URL;
mongoose.set("strictQuery", true); //TODO: IMPORTANTE

module.exports = () => {
  const connect = () => {
    mongoose
      .connect(DB_URI, {
        // useNewUrlParser: true,
        // useUnifiedTopology: true,
        maxPoolSize: 10,
        authSource: "admin",
        // user: config.USERDB,
        // pass: config.PASSWORD,
      })
      .then(() => console.log("Mongoose to Connected👾"))
      .catch((err) => {
        console.log(err);
      });
  };
  connect();
};
