const express = require("express");
const klubController = require("../controller/klubController");
const { verifyAuth, hanyaRole } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/", klubController.getKlub);
router.get("/:id", klubController.getKlubById);
router.post("/", verifyAuth, hanyaRole("admin"), klubController.createKlub);
router.put("/:id", verifyAuth, hanyaRole("admin"), klubController.updateKlub);
router.delete("/:id", verifyAuth, hanyaRole("admin"), klubController.deleteKlub);

module.exports = router;
