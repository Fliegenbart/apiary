import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import hivesRouter from "./hives";
import notesRouter from "./notes";
import treatmentsRouter from "./treatments";
import queenRouter from "./queen";
import photosRouter from "./photos";
import voiceNotesRouter from "./voice-notes";
import harvestsRouter from "./harvests";
import membersRouter from "./members";
import conditionsRouter from "./conditions";
import learnRouter from "./learn";
import businessRouter from "./business";
import auditRouter from "./audit";
import neighborhoodRouter from "./neighborhood";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(hivesRouter);
router.use(notesRouter);
router.use(neighborhoodRouter);
router.use(treatmentsRouter);
router.use(queenRouter);
router.use(photosRouter);
router.use(voiceNotesRouter);
router.use(harvestsRouter);
router.use(membersRouter);
router.use(auditRouter);
router.use(conditionsRouter);
router.use(learnRouter);
router.use(businessRouter);

export default router;
