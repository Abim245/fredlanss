import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

// Change each path to your real file name, e.g. "../controllers/jobs.js"
import { createJob, listJobs, getJob, updateJob, cancelJob, selectNow } from "../controllers/jobs.js";
import { placeBid, listBids, getMyBid } from "../controllers/bid.js";
import { submitWork, getSubmission, approveWork, requestRevision } from "../controllers/submission.js";
import { raiseDispute , getJobDispute} from "../controllers/dispute.js";
import { sendMessage, listMessages } from "../controllers/message.js";
import { createReview, listJobReviews } from "../controllers/review.js";

const router = Router();
router.use(protect); // every job route needs a logged-in user

router.route("/").post(authorize("client"), createJob).get(listJobs);
router.route("/:id").get(getJob).patch(authorize("client"), updateJob);
router.post("/:id/cancel", authorize("client"), cancelJob);
router.post("/:id/select", authorize("client", "admin"), selectNow);

router.route("/:id/bids")
  .post(authorize("freelancer"), placeBid)
  .get(authorize("client", "admin"), listBids);
router.get("/:id/my-bid", authorize("freelancer"), getMyBid);
router.post("/:id/submit", authorize("freelancer"), upload.array("files", 5), submitWork);
router.get("/:id/submission", getSubmission);
router.post("/:id/approve", authorize("client"), approveWork);
router.post("/:id/request-revision", authorize("client"), requestRevision);
router.route("/:id/dispute")
  .get(getJobDispute)
  .post(authorize("client", "freelancer"), upload.array("evidence", 5), raiseDispute);
router.route("/:id/reviews").get(listJobReviews).post(authorize("client", "freelancer"), createReview);

export default router;