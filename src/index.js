import app from "./app";
import config from "./config";
const initDB = require("./database/mongoData");

const PORT = config.PORT || 3000;

const start = performance.now();
app.listen(PORT, () => {
  console.log(`server-startup: ${(performance.now() - start).toFixed(3)}ms`);
  console.log(`Server on port ${PORT}`);
  initDB();
});
