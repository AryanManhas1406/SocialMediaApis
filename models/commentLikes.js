const mongoose = require("mongoose");

const commentLikesSchema = new mongoose.Schema({
  commentId: { type: mongoose.Schema.Types.ObjectId, ref: "Comment" },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User" }
});

commentLikesSchema.index({ userId: 1, commentId: 1 }, { unique: true });

module.exports = mongoose.model("commentLikes", commentLikesSchema);