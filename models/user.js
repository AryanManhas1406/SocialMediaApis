const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true
    },
    email : {
        type : String,
        required : true,
    },
    password : {
        type : String,
        required : true
    },
    accountType : {
        type : String,
        enum : ["Public","Private"],
        default : "Public"
    },
    followerCount : {
        type : Number,
        default : 0
    },
    followingCount : {
        type : Number,
        default : 0
    },
    profileImage : {
        type : String,
    }
    
})
module.exports = mongoose.model("User",userSchema)