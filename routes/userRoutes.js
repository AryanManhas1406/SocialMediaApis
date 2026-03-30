const express = require("express");
const router = express.Router();
const {createUser, createPost, showPosts, showAllPosts, unblockUser, blockedUser, addLikes, unLike, addComment, deleteComment, replyTo, commentLike, toggleLike, viewComment} = require("../controllers/userControllers.js")
const {followUser, followingListing, followerList, unfollowUser, viewProfile, acceptRequest, loginApi} = require("../controllers/followController.js");
const { authMiddleware } = require("../middlewares/authMiddlewares.js");

  
router.post("/createUser",createUser);
router.post("/followUser",authMiddleware,followUser);
router.post("/followingListing",authMiddleware,followingListing)
router.post("/followerList",authMiddleware,followerList)
router.post("/unfollowUser",authMiddleware,unfollowUser)
router.post("/viewProfile/:id",authMiddleware,viewProfile);
router.post("/acceptRequest",authMiddleware,acceptRequest);
router.post("/loginApi",loginApi);
router.post("/createPost",createPost);
router.post("/showPosts",authMiddleware,showPosts);
router.post("/showAllPosts",authMiddleware,showAllPosts);
router.post("/unblockUser",authMiddleware,unblockUser);
router.post("/blockedUser",authMiddleware,blockedUser);
// router.post("/addLikes",authMiddleware,addLikes);
// router.post("/unLike",authMiddleware,unLike);
router.post("/toggle",authMiddleware,toggleLike)
router.post("/addComment",authMiddleware,addComment)
router.post("/deleteComment",authMiddleware,deleteComment)
router.post("/replyTo",authMiddleware,replyTo)
router.post("/commentLike",authMiddleware,commentLike);
router.get("/viewComments/:postId",authMiddleware,viewComment)






module.exports = router;