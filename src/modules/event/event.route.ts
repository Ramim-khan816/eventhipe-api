import { Router } from "express";
 
import * as eventController from "./event.controller";
import {auth} from "../../middleware/auth.middleware";
 
const router = Router();

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

router.post("/", auth("organizer"), eventController.createEvent);
router.patch("/:id", auth("organizer"), eventController.updateEvent);
router.delete("/:id", auth("organizer"), eventController.deleteEvent);

export const eventRoutes = router;
