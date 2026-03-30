// const mongoose = require("mongoose");
// const CommentSchema = new mongoose.Schema({
//     postId : {
//         type : mongoose.Schema.Types.ObjectId,
//         ref : "Post"
//     },
//     userId : {
//         type : mongoose.Schema.Types.ObjectId,
//         ref : "User"
//     },
//     Comments : {
//         type : String,
//         default : undefined
//     },
//     createdAt: { type: Date, default: Date.now },
//     parentCommentId : {
//         type : mongoose.Schema.Types.ObjectId,
//         ref : "Comment",
//         default : null
//     },
//     CommentLikesCount : {
//         type : Number,
//         default : 0
//     }

// });





// module.exports = mongoose.model("Comment",CommentSchema);
const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  Comments: {
    type: String,
    required: true
  },
  createdAt: { type: Date, default: Date.now },
  parentCommentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment",
    default: null
  },
  CommentLikesCount: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model("Comment", CommentSchema);
