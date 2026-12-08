const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      user: user,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

const catalog = require("../quests.json");
const validKeys = new Set(
  Object.entries(catalog).flatMap(([realm, problems]) =>
    problems.map((problem) => realm + "/" + problem.id),
  ),
);

router.patch("/profile", authMiddleware, async (req, res) => {
  const {
    completed = [],
    displayName,
    avatar,
    photo,
    equipped,
    lastRealm,
  } = req.body || {};
  if (
    (photo !== undefined &&
      (typeof photo !== "string" ||
        photo.length > 80000 ||
        (photo !== "" &&
          !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(photo)))) ||
    !Array.isArray(completed) ||
    completed.length > validKeys.size ||
    completed.some((key) => !validKeys.has(key)) ||
    (displayName !== undefined &&
      (typeof displayName !== "string" ||
        !displayName.trim() ||
        displayName.length > 32)) ||
    (avatar !== undefined &&
      (!Number.isInteger(avatar) || avatar < 0 || avatar > 5)) ||
    (equipped !== undefined &&
      (typeof equipped !== "string" || equipped.length > 32)) ||
    (lastRealm !== undefined && !Object.hasOwn(catalog, lastRealm))
  ) {
    return res.status(400).json({ message: "Invalid journal entry" });
  }
  const fields = { photo, displayName, avatar, equipped, lastRealm };
  const edits = Object.fromEntries(
    Object.entries(fields)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, { $literal: v }]),
  );
  // Merge solves and timestamps in one document update, preserving the original solve order.
  const previous = { $ifNull: ["$completed", []] };
  const unique = [...new Set(completed)];
  const stamps = Object.fromEntries(unique.map((key) => [key, "$$NOW"]));
  const user = await User.findByIdAndUpdate(
    req.userId,
    [
      {
        $set: {
          ...edits,
          completed: {
            $concatArrays: [
              previous,
              {
                $filter: {
                  input: unique,
                  as: "key",
                  cond: { $not: [{ $in: ["$$key", previous] }] },
                },
              },
            ],
          },
          solvedAt: { $mergeObjects: [stamps, { $ifNull: ["$solvedAt", {}] }] },
        },
      },
    ],
    { new: true, updatePipeline: true },
  ).select("-password");
  if (!user) return res.sendStatus(404);
  res.json({ user });
});
module.exports = router;
