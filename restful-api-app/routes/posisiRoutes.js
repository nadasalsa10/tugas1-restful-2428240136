const express = require("express");
const posisiController = require("../controller/posisiController");
const { verifyAuth, hanyaRole } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/", posisiController.getPosisi);
router.get("/:id", posisiController.getPosisiById);
router.post("/", verifyAuth, hanyaRole("admin"), posisiController.createPosisi);
router.put("/:id", verifyAuth, hanyaRole("admin"), posisiController.updatePosisi);
router.delete("/:id", verifyAuth, hanyaRole("admin"), posisiController.deletePosisi);

module.exports = router;
