const mongoose = require("mongoose");
const blockSchema = new mongoose.Schema({
    blockedId : {
   type : mongoose.Schema.Types.ObjectId,
   ref : "User"
    }
    ,
    blockerId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    }
})

module.exports = mongoose.model("Block",blockSchema);