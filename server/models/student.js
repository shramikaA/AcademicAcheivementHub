const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");


const studentSchema = new Schema({
  username:"String",
  name:"String",
  department:"String",
  passOutYear:"Number",
  rollNumber:"String",
  section:"String",
});

studentSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("Student", studentSchema);