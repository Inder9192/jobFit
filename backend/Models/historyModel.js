import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    resumeData: { type: Object, required: true },

    jdData: { type: Object, required: true },

    matchResult: { type: Object, required: true }
  },
  { timestamps: true }
);

const History = mongoose.model("History", historySchema);
export default History;
