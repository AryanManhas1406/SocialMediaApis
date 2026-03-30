const mongoose = require("mongoose");
const PostSchema = new mongoose.Schema({
    
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    },
    image : {
   type : String
    },
    caption : {
       type :  String
    },
    likesCount : {
        type : Number,
        default : 0
    },
    commentsCount : {
        type : Number,
        default : 0
    }
   
},{timestamps : true});


module.exports = mongoose.model("Post",PostSchema);