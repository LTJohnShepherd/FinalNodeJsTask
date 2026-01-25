const jwt = require("jsonwebtoken")
require("dotenv").config();


exports.auth = (req,res,next) => {
   // req.body , req.params, req.query , req.header
  const token = req.header("x-api-key");

  if(!token){
    return res.status(401).json({error:"You must send token 111"})
  }
  try{
    const tokenData = jwt.verify(token,process.env.TOKEN_KEY)
    req.tokenData = tokenData
    next()
  }
  catch(err){
    return res.status(401).json({msg:"Token invalid or expired 222"})
  }
}

exports.authAdmin = (req,res,next) => {
  const token = req.header("x-api-key");
  if(!token){
    return res.status(401).json({error:"You must send token 111"})
  }
  try{
    const tokenData = jwt.verify(token,process.env.TOKEN_KEY)
    if(tokenData.role != "admin"){
      return res.status(401).json({msg:"You must be admin in this endpoint"})
    }
    req.tokenData = tokenData
    next()
  }
  catch(err){
    return res.status(401).json({msg:"Token invalid or expired 222"})
  }
}