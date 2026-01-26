const express = require("express");
const { ToyModel, validToy } = require("../models/toyModel")
const {auth} = require("../middlewares/auth");
const router = express.Router();


router.get("/",async(req,res) => {
  const limit = req.query.limit || 10
  const skip = req.query.skip || 0;
  const sort = req.query.sort || "_id"
  const reverse  = req.query.reverse == "yes" ? 1 : -1;
  const searchQ = req.query.s;
  const cat_name = req.query.category;
  const user_id = req.query.user_id;
  const filterMongo = {};

  if(cat_name){
    filterMongo.category = cat_name;
  }

  if(searchQ){
    const searchExp = new RegExp(searchQ,"i");
    filterMongo.$or = [{name:searchExp},{info:searchExp}] 
  }

  if(user_id){
    filterMongo.user_id = user_id;
  }

  try {
      const data = await ToyModel
      .find(filterMongo)
      .limit(limit)
      .skip(skip)
      .sort({[sort]:reverse})
      res.json(data);
    }
    catch (err) {
      console.log(err);
      res.status(502).json({ err })
    }
})


router.get("/search", async(req,res) => {
  const searchQ = req.query.s;
  try {
    const searchExp = new RegExp(searchQ,"i");
    const data = await ToyModel.find({$or:[{name:searchExp}, {price:Number(searchQ) || 0}]});
    res.json(data);
  } 
  catch (error) {
    console.log(err);
    res.status(502).json({ err })
  }
})


router.get("/category/:catname",async(req,res) => {
  try {
    const catname = req.params.catname;
    const data = await ToyModel.find({category:catname});
    res.json(data);
  } catch (error) {
      console.log(err);
    res.status(502).json({ err })
  }
})


router.get("/prices",async(req,res) => {
  try{
    const max = req.query.max || Infinity;
    const min = req.query.min || 0;
    const data = await DrinkModel.find({$and:[{price:{$gte:min}},{price:{$lte:max}}]});
    res.json(data)
  }
  catch(err){
    console.log(err);
    res.status(502).json({err})
  }
})


router.get("/single/:id",async(req,res) => {
  try {
    const id = req.params.id;
    const data = await ToyModel.findOne({_id:id});
    res.json(data);
  } catch (error) {
      console.log(err);
    res.status(502).json({ err })
  }
})


router.get("/count",async(req,res) => {
  try {
    const count = await ToyModel.countDocuments({});
    res.json({count});
  } catch (error) {
      console.log(err);
    res.status(502).json({ err })
  }
})


router.post("/", auth, async (req, res) => {
  const validBody = validToy(req.body);
  if (validBody.error) {
    return res.status(400).json(validBody.error.details);
  }
  try {
    const toy = new ToyModel(req.body);
    toy.user_id = req.tokenData._id
    await toy.save();
    res.status(201).json(toy)
  }
  catch (err) {
    console.log(err);
    res.status(502).json({ err })
  }
})


router.put("/:id", auth,async(req,res) => {
  const validBody = validToy(req.body);
  if (validBody.error) {
    return res.status(400).json(validBody.error.details);
  }
  try{
    const id = req.params.id;
    const data = await ToyModel.updateOne({_id:id,user_id:req.tokenData._id},req.body);
    res.json(data);
  }
  catch(err){
    console.log(err);
    res.status(502).json({err})
  }
})


router.delete("/:id", auth,async(req,res) => {
  try{
    const id = req.params.id;
    if(req.tokenData.role == "admin"){
      const data = await ToyModel.deleteOne({_id:id});
      return res.json(data);
    }
    const data = await ToyModel.deleteOne({_id:id,user_id:req.tokenData._id});
    res.json(data);
  }
  catch(err){
    console.log(err);
    res.status(502).json({err})
  }
})

module.exports = router;