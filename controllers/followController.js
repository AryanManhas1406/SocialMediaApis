const follow = require("../models/follow.js");
const user = require("../models/user.js");

const User = require("../models/user.js");
const jwt = require("jsonwebtoken")

exports.followUser = async(req,res) =>{
    try{
      const followerId = req.user.id;
        const {followingId} = req.body;
        if(followerId == followingId){
            return res.send("The user can't follow himself or herself")
        }
        const alreadyFollowed = await follow.findOne({
            followerId,followingId
        })
        if(alreadyFollowed){
            return res.send("Already requested or following")
        }
        const userToFollow = await User.findById(followingId);
        if(!userToFollow){
            return res.send("The user is not exist ")
        }
        if(userToFollow.accountType === "Public"){
        await follow.create({
            followerId,
            followingId,
            status : "accepted"
        })
        await User.findByIdAndUpdate(
  followerId,
  { $inc: { followingCount: 1 } }
);

await User.findByIdAndUpdate(
  followingId,
  { $inc: { followerCount: 1 } }
);
        return res.send("Followed Successfully");}
        else{
            await follow.create({
                followerId,
                followingId,
                status : "pending"
            });
            return res.send("Follow request sent !!!!")
        }

    }catch(err){
        return res.send(`There is some error in the followuser , ${err}`)
    }
}
// exports.followingListing = async(req,res) =>{
// let id = req.params.id;
// const Follower =await follow.find({followerId:id})
// const listing = Follower.forEach((item)=>{
//     let id = item.followingId;
//     const output = await User.find({id});

// })
// res.send(output);
exports.followingListing = async (req, res) => {
  try {

    let id = req.user.id;

    const followers = await follow.find({ followerId: id,status : "accepted" });

    let output = [];
;

  
   for (const item of followers) {
  const user = await User.findById(item.followingId);

  // const isBackFollowed = await follow.exists({
  //   followerId: user._id,
  //   followingId: req.user.id,
  //   status: "accepted"
  // });

  // output.push({
  //   ...user._doc,
  //   isBackFollowed: Boolean(isBackFollowed)
  // });
  output.push(user)
}

    res.send(output);

  } catch (error) {
    res.send(error.message);
  }
};

exports.followerList = async(req,res) =>{
    try{
let id = req.user.id;
const followers = await follow.find({followingId:id});
let output = [];
for (item of followers){
    const user = await User.findById(item.followerId);
   

const isFollowing = await follow.exists({
    followerId: req.user.id,
    followingId: user._id,
    status: "accepted"
  });

  output.push({
    ...user._doc,
    isFollowing: Boolean(isFollowing)
  });}

res.send(output);
    }
    catch(err){
        res.send(`There is some error in the followerList,${err}`)
    }

}


exports.unfollowUser = async (req, res) => {
  try {

    const id = req.user.id; 
    const { removeFollowerId } = req.body; 

    const followRecord = await follow.findOne({
      followerId: removeFollowerId,
      followingId: id
    });

    if (!followRecord) {
      return res.send("Follow relationship not found");
    }

    await follow.deleteOne({
  followerId: removeFollowerId,
  followingId: id
});


    await User.updateOne(
  { _id: id, followerCount: { $gt: 0 } },
  { $inc: { followerCount: -1 } }
);

await User.updateOne(
  { _id: removeFollowerId, followingCount: { $gt: 0 } },
  { $inc: { followingCount: -1 } }
);

    res.send("User unfollowed successfully");

  } catch (error) {
    res.send(error.message);
  }
};
exports.viewProfile = async (req,res)=>{
 try{

    const id = req.params.id;
    const currentUser = req.user.id;

    const user = await User.findById(id);

    if(!user){
        return res.send("The user is not existing");
    }

    const followRecord = await follow.findOne({
        followerId: currentUser,
        followingId: id,
        status: "accepted"
    });

    return res.send({
        user,
        isFollowed: followRecord ? true : false
    });

 }catch(err){
    res.send(err.message);
 }
}
exports.acceptRequest = async(req,res)=>{
    try{
      let followerId = req.user.id
    const {followingId} = req.body;
    await follow.findOneAndUpdate(
  { followerId: followerId, followingId: followingId, status: "pending" },
  { $set: { status: "accepted" } }
);
    await User.findByIdAndUpdate(followerId,{$inc : {followingCount:1}});
    await User.findByIdAndUpdate(followingId,{$inc : {followerCount:1}});

    res.send("Follow request accepted");}
    catch(err){
        return res.send(`There is Some error while accepting the request,${err}`);
    }

}
exports.loginApi = async(req,res)=>{
  const {email,password} = req.body;
  const user = await User.findOne({email})
 if(!user){
  return res.send("The user with this email with not exist");
 };
 const token =  jwt.sign(
  {id : user._id,},
  process.env.jwt_Secret,{
    expiresIn : "7d"
  }

 )
 res.send({token,user});}