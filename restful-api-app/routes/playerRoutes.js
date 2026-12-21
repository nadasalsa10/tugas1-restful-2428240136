const express = require("express");

const router = express.Router();

const playerController = require("../controller/playersController");
const { verifyAuth, hanyaRole } = require("../middlewares/authMiddleware");

// GET /players
router.get("/", playerController.getPlayers);

// GET /players/:id
router.get("/:id", playerController.getPlayerById);

// POST /players
router.post("/", verifyAuth, hanyaRole("user", "admin"), playerController.createPlayer);

// PUT /players/:id
router.put("/:id", verifyAuth, hanyaRole("user", "admin"), playerController.updatePlayer);

// DELETE /players/:id (khusus admin pada JWT; tetap kompatibel x-api-key Tugas 3)
router.delete("/:id", verifyAuth, hanyaRole("admin"), playerController.deletePlayer);

module.exports = router;
