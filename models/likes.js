const mongoose = require("mongoose");
const likesSchema = new mongoose.Schema({
    postId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Post"
    },
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    },
    
});
likesSchema.index({ userId: 1, postId: 1 }, { unique: true });

module.exports = mongoose.model("like",likesSchema);