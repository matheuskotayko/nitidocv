import { createVisitHandler, openRedis } from "./_metrics.js";

export default createVisitHandler(openRedis);
