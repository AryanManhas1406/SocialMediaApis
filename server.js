const express = require("express");
const app = express();
const path = require("path")
const connectDb = require("./config/db.js")
const dotenv = require("dotenv");
const routes = require("./routes/userRoutes.js");
const uploadRoutes = require("./routes/uploadRoutes.js");
dotenv.config();
app.use(express.json()); 
app.use("/",routes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.get("/",(req,res)=>{
    res.send("API working smoothely");
})
app.use("/api",uploadRoutes);

app.listen(8080,()=>{
    console.log("The server is running on the port no. 8080");
    connectDb();
})


