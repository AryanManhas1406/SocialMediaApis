const express = require("express");
const User = require("../models/user.js")
const bcrypt = require("bcrypt");
const { post } = require("../routes/userRoutes.js");
const Post = require("../models/post.js");
const Follow = require("../models/follow.js");
const { set } = require("mongoose");
const user = require("../models/user.js");
const Block = require("../models/block.js")
const mongoose = require("mongoose");
const likes = require("../models/likes.js");
const Comment = require("../models/comments.js");
const commentLikes = require("../models/commentLikes.js");

exports.createUser = async(req,res) =>{
    try{
    const {name,email,password,accountType} = req.body;
    const hashedPassword = await bcrypt.hash(password,10)


     const user = await User.create({
        name : name,
        email : email,
        password : hashedPassword,
        accountType : accountType

    });
    res.send(user)

    }
    catch(err){
        return res.send(`There is some error while creating the user,${err}`);
    }

}
exports.addFollower = async(req,res) =>{
    try{
    const id = req.params.id;
    const user = await User.findOne({_id : id});
    if(!user){
        return res.send("The user is not exist with this id");
    }
    if(user.accountType === "Public"){
     user.followers = user.followers+1;
     await user.save();
    }
    else{
        const {allow} = req.body;
        if(allow === "Yes"){
            user.followers = user.followers+1;
            await user.save()
        }
        else{
            return res.send("The user is not accepting your request yet!!")
        }
    }
    res.send(user)
}catch(err){
    return res.send(`There in some error while adding the followers,${err}`)
}
}
exports.addFollowing = async(req,res)=>{
    try{
        let id = req.params.id;
        const user = await User.findOne({_id : id});
        user.following = user.following+1;
        await user.save();
        return res.send(user);
}
    catch(err){
        return res.send("There is some error for following");
    }
}
exports.uploadProfileImage = async(req,res)=>{
    try{
        if(!req.file){
            return res.send("No file uploaded");
        };
           const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {profileImage : imageUrl},
            {new : true}
        );
        res.json({
            message : "Profile Image uploaded",
            imageUrl,
            user
        })
    }
    catch(err){
        return res.send(`There is error while uploading the image,${err}`);
    }
}
exports.createPost = async(req,res)=>{
    try{
        let { userId,image,caption} = req.body;
        await Post.create({
            userId : userId,
            image : image,
            caption : caption
        })
        res.send("The post is created");
    }
    catch(err){
        res.send(`There is Some error while creating the Post,${err}`);

    }
}

exports.showPosts = async (req, res) => {

  try {

    const page = parseInt(req.query.page) || 1;
    const limit = 4;
    const skip = (page - 1) * limit;

    const myId = new mongoose.Types.ObjectId(req.user.id);

    const followers = await Follow.find({
      followerId: myId,
      status: "accepted"
    });

    const fIds = followers.map(f => f.followingId);
    const posts = await Post.aggregate([
      {
        $match:{
          userId:{ $in: fIds }
        }
      },
      {
        $lookup:{
          from:"blocks",

          let:{
            postUser:"$userId"
          },

          pipeline:[
            {
              $match:{
                $expr:{
                  $and:[
                    { $eq:["$blockerId", myId] },
                    { $eq:["$blockedId","$$postUser"] }
                  ]
                }
              }
            }
          ],

          as:"blocked"
        }
      },

      {
        $match:{
          blocked:{ $size:0 }
        }
      },
      {
        $lookup:{
          from:"users",

          localField:"userId",
          foreignField:"_id",

          as:"user"
        }
      },

      { $unwind:"$user" },
      {
        $sort:{
          createdAt:-1
        }
      },

      { $skip:skip },

      { $limit:limit },

      {
        $project:{

          _id:1,

          caption:1,

          image:1,

          user:{
            _id:"$user._id",
            name:"$user.name",
            profilePic:"$user.profilePic"
          }

        }
      }

    ]);

    res.json({
      page,
      posts
    });

  }
  catch(err){

    res.send(err);

  }

};

exports.showAllPosts = async (req, res) => {
  try {
     const page = parseInt(req.query.page) || 1;
    const limit = 3;
    let id = req.user.id;
    console.log(page);
const user = await User.findById(id);
const posts = await Post.find({
      userId: id
    }).skip((page - 1) * limit)
      .limit(limit);
    res.send(posts);

  }
  catch (err) {
    res.send(`There is some error while showing the posts, ${err}`);
  }
};
exports.blockedUser = async(req,res) =>{
    try{
        const blockerId = req.user.id;
        const {blockedId} = req.body;
        await Block.create({
            blockerId : blockerId,
            blockedId : blockedId
        })
        return res.send("The user is successfully blocked ")
    }
    catch(err){
        res.send(`There is some error in blocking the user,${err}`);
    }
}
exports.unblockUser = async (req, res) => {
  try {

    const blockerId = req.user.id;  
    const { blockedId } = req.body;

    const result = await Block.findOneAndDelete({
      blockerId,
      blockedId
    });

    if (!result) {
      return res.status(404).json({
        message: "User was not blocked"
      });
    }

    return res.status(200).json({
      message: "User successfully unblocked"
    });

  } 
  catch (err) {

    return res.status(500).json({
      message: "Error while unblocking user",
      error: err.message
    });

  }
};
// exports.addLikes = async (req,res) => {
//   try{
//   const {postId} = req.body;
//   const userId = new mongoose.Types.ObjectId(req.user.id);
//   const existingLike = await likes.findOne({userId : userId,
//     postId : postId
//   })
//   if(existingLike){
//     return res.send("Already liked the posts");
//   }

//   await likes.create({
//     postId : postId,
//     userId : userId
//   })
// await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 }},{new:true});
//    res.json("THE POST IS LIKED SUCCESSFULLY")}
//    catch(err){
//     res.send(`There is error while liked the post,${err}`)
//    }

// }
// exports.unLike = async (req,res) =>{
//   try{
//     const userId = new mongoose.Types.ObjectId(req.user.id);
//     const {postId} = req.body;
//     const deletedLike = await likes.findOneAndDelete({ userId, postId });

//     if (!deletedLike) {
//       return res.send({ message: "Post not liked yet" });
//     }
// await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } }, { new: true });

//     return res.send({ message: "Post unliked successfully" });

//   }
//   catch(err){
//     return res.send(`There is some error while unliking the post,${err}`)
//   }
// }

exports.toggleLike = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const { postId } = req.body;
    const existingLike = await likes.findOne({ userId, postId });

    if (existingLike) {
      await likes.findOneAndDelete({ userId, postId });
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } }, { new: true });
      return res.status(200).json({ message: "Post unliked", liked: false });

    } else {
      await likes.create({ userId, postId });
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 } }, { new: true });
      return res.status(200).json({ message: "Post liked", liked: true });
    }

  } catch (err) {
    return res.status(500).json({ message: "Error toggling like", error: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const { postId, comment, parentCommentId } = req.body;

    if (!postId || !comment) {
      return res.status(400).json({ message: "postId and comment are required" });
    }

    await Comment.create({
      userId,
      postId: new mongoose.Types.ObjectId(postId),
      Comments: comment,
      parentCommentId: parentCommentId
        ? new mongoose.Types.ObjectId(parentCommentId)
        : null
    });

    if (!parentCommentId) {
      await Post.findByIdAndUpdate(
        postId,
        { $inc: { commentsCount: 1 } },
        { new: true }
      );
    }

    return res.status(201).json({ message: "Comment added successfully" });

  } catch (err) {
    return res.status(500).json({
      message: "Error adding comment",
      error: err.message
    });
  }
};
exports.viewComment = async (req, res) => {
  try {
    const { postId } = req.params;

    const page = parseInt(req.query.page) || 1;
    const limit = 4;
    const skip = (page - 1) * limit;

    const comments = await Comment.aggregate([
      {
        $match: {
          postId: new mongoose.Types.ObjectId(postId),
          parentCommentId: null
        }
      },

      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      {
        $lookup: {
          from: "comments",
          let: { commentId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$parentCommentId", "$$commentId"]
                }
              }
            },
            {
              $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "replyUser"
              }
            },
            { $unwind: "$replyUser" },
            { $sort: { createdAt: 1 } }, 
            {
              $project: {
                _id: 1,
                Comments: 1,
                createdAt: 1,
                replyUser: {
                  _id: "$replyUser._id",
                  name: "$replyUser.name",
                  profilePic: "$replyUser.profilePic"
                }
              }
            }
          ],
          as: "replies"
        }
      },
      {
        $project: {
          _id: 1,
          Comments: 1,
          createdAt: 1,
          user: {
            _id: "$user._id",
            name: "$user.name",
            profilePic: "$user.profilePic"
          },
          replies: 1
        }
      }

    ]);

    return res.status(200).json({
      success: true,
      page,
      comments
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


exports.deleteComment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { commentId } = req.body;

    if (!commentId) {
      return res.status(400).json({ message: "commentId is required" });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Unauthorized to delete this comment" });
    }
    await Comment.findByIdAndDelete(commentId);
    await Comment.deleteMany({ parentCommentId: commentId });

    if (!comment.parentCommentId) {
      await Post.findByIdAndUpdate(
        comment.postId,
        { $inc: { commentsCount: -1 } },
        { new: true }
      );
    }

    return res.status(200).json({ message: "Comment deleted successfully" });

  } catch (err) {
    return res.status(500).json({
      message: "Error deleting comment",
      error: err.message
    });
  }
};


exports.replyTo = async (req, res) => {
  try {

    const userId = new mongoose.Types.ObjectId(req.user.id);
    const { postId, commentId, comment } = req.body;


    const existingComment = await Comment.findById(commentId);

    if (!existingComment) {
      return res.status(404).json({
        message: "Comment not found"
      });
    }
    await Comment.create({
      userId,
      postId: new mongoose.Types.ObjectId(postId),
      Comments: comment,
      parentCommentId: new mongoose.Types.ObjectId(commentId)
    });
    await Post.findByIdAndUpdate(
      postId,
      { $inc: { commentsCount: 1 } },
      { new: true }
    );

    return res.status(201).json({
      message: "Reply added successfully"
    });

  } catch (err) {

    return res.status(500).json({
      message: "Error adding reply",
      error: err.message
    });

  }
};

exports.commentLike = async (req,res)=>{
  try{
  const userId = new mongoose.Types.ObjectId(req.user.id);
  let {commentId}= req.body;
  
  const existingComment = await Comment.findById(commentId);
    if (!existingComment) {
      return res.status(404).json({ message: "Comment not found" });
    }
const existingLike = await commentLikes.findOne({ userId, commentId });
    if (existingLike) {
      return res.status(400).json({ message: "Comment already liked" });
    }
    await commentLikes.create({
    userId : userId,
    commentId : commentId
  });
await Comment.findByIdAndUpdate(commentId, { $inc: { CommentLikesCount: 1 } }, { new: true });
  return res.send("The comment is successfully liked")
  }
  catch(err){
    return res.send(`There is some error while liking the comment ${err}`)
  }
}