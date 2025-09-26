import { Storage } from "@google-cloud/storage";

const ksyFilename = require("./tukit-466019-e2b71e59ee06.json");
import config from "../../config";

let projectId = "tukit-466019";
let keyFilename = "tukit-466019-e2b71e59ee06";

const storage = new Storage({
  projectId,
  keyFilename,
  credentials: ksyFilename,
});
const bucket = storage.bucket(config.NAMEGOOGLECLOUD);
export { bucket };
