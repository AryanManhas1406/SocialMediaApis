const jwt = require("jsonwebtoken");
exports.authMiddleware = (req,res,next)=>{
    try{
        const header = req.headers.authorization;
        if(!header){
            return res.send("No token provided");
        }
        const token = header.split(" ")[1];
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch(err){
        return res.send(`The error in the authMiddleware is as , ${err}`)
    }
}
