const mongoose = require("mongoose");
const Joi = require("joi");

const schema = new mongoose.Schema({
  name:String,
  info:String,
  category:String,
  price:Number,
  user_id:String,
},{timestamps:true})

exports.ToyModel = mongoose.model("toys",schema);

exports.validToy = (_reqBody) => {
  const joiSchema = Joi.object({
    name:Joi.string().min(2).max(99).required(),
    info:Joi.string().min(2).max(99).required(),
    category:Joi.string().min(2).max(99).required(),
    price:Joi.number().min(1).max(999).required(),
    cals:Joi.number().min(0).max(9999).required(),
  })
  return joiSchema.validate(_reqBody)
}