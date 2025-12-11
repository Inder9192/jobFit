import History from "../Models/historyModel.js";


// -------------------- SAVE HISTORY --------------------
export const saveHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const { resumeData, jdData, matchResult } = req.body;

    if (!resumeData || !jdData || !matchResult) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const history = await History.create({
      user: userId,
      resumeData,
      jdData,
      matchResult
    });

    return res.json({
      message: "History saved successfully",
      history
    });

  } catch (err) {
    console.error("Save History Error →", err);
    return res.status(500).json({
      message: "Failed to save history",
      error: err.message
    });
  }
};



// -------------------- GET HISTORY (Paginated) --------------------
export const getUserHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const items = await History.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await History.countDocuments({ user: userId });
    const hasMore = page * limit < total;

    return res.json({
      page,
      limit,
      total,
      hasMore,
      nextPage: hasMore ? page + 1 : null,
      items
    });

  } catch (err) {
    console.error("Get History Error →", err);
    return res.status(500).json({
      message: "Failed to fetch history",
      error: err.message
    });
  }
};



// -------------------- GET SINGLE HISTORY BY ID --------------------
export const getHistoryById = async (req, res) => {
  try {
    const userId = req.user._id;
    const historyId = req.params.id;

    const entry = await History.findById(historyId);

    if (!entry) {
      return res.status(404).json({ message: "History entry not found" });
    }

    if (entry.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized to view this entry" });
    }

    return res.json(entry);

  } catch (err) {
    console.error("Get History By ID Error →", err);
    return res.status(500).json({
      message: "Failed to fetch history entry",
      error: err.message
    });
  }
};



// -------------------- DELETE SINGLE HISTORY ENTRY --------------------
export const deleteHistoryById = async (req, res) => {
  try {
    const userId = req.user._id;
    const historyId = req.params.id;

    const entry = await History.findById(historyId);

    if (!entry) {
      return res.status(404).json({ message: "History entry not found" });
    }

    if (entry.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this entry" });
    }

    await History.deleteOne({ _id: historyId });

    return res.json({ message: "History entry deleted successfully" });

  } catch (err) {
    console.error("Delete History Error →", err);
    return res.status(500).json({
      message: "Failed to delete history entry",
      error: err.message
    });
  }
};



// -------------------- CLEAR ALL HISTORY OF USER --------------------
export const clearAllHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    await History.deleteMany({ user: userId });

    return res.json({ message: "All history cleared successfully" });

  } catch (err) {
    console.error("Clear History Error →", err);
    return res.status(500).json({
      message: "Failed to clear history",
      error: err.message
    });
  }
};
