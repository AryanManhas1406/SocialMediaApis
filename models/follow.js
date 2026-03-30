const mongoose = require("mongoose");
const followSchema = new mongoose.Schema({
    followerId : {
        type: mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    followingId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    status : {
        type : String,
        enum : ["pending","accepted"],
        default : "pending"
    }
})

module.exports = mongoose.model("Follow",followSchema);