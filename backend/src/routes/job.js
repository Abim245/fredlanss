import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { createJob , listJobs, getJob, updateJob, cancelJob, selectNow} from "../controllers/jobs.js";

const router = Router();
router.use(protect);

router.post("/", authorize("client"), createJob);
router.get("/", listJobs);
router.get("/:jobId", getJob);
router.put("/:jobId", authorize("client"), updateJob);
router.delete("/:jobId", authorize("client"), cancelJob);
router.post("/:jobId/select-now", authorize("client"), selectNow);

export default router;