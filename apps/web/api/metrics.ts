import { createReadHandler, openRedis } from "./_metrics.js";

export default createReadHandler(openRedis);
