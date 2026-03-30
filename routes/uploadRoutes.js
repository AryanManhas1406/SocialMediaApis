const express = require("express");
const router = express.Router();
const {authMiddleware} = require("../middlewares/authMiddlewares");
const upload = require("../middlewares/multer");
const { uploadProfileImage } = require("../controllers/userControllers");


router.post("/upload-profile",authMiddleware,upload.single("profile"),uploadProfileImage,(req,res)=>{
    res.json({
        message : "uploaded",
        file : req.file
    })
})
module.exports = router;