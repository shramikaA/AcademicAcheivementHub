const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const certificationSchema = new Schema({
  owner:String,
  file:[String],
  description:String,
});

module.exports = mongoose.model("Certifications", certificationSchema);