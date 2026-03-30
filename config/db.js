const mongoose = require("mongoose");
const express = require("express");
const connectDb = async () =>{
    try{
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Database connected Successfully")
    }
    catch(err){
        console.log(`There is some error while connecting the database , ${err}`)
    }
}
module.exports = connectDb;