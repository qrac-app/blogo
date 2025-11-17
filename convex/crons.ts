import { cronJobs } from "convex/server";

import { api } from "./_generated/api";

const crons = cronJobs();

crons.interval("checkScheduledBlogs", { seconds: 60 }, (api as any)["actions/publishScheduled"].checkScheduledBlogs);

export default crons;
