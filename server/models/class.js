const mongoose = require("mongoose")
const Schema = mongoose.Schema
const Student = require("../models/student")

const classSchema = new Schema({
    branch:String,
    year:Number,
    section:String,
    students:[
        {
            type:Schema.Types.ObjectId,
            ref: "Student",
        }
    ]
})

module.exports = mongoose.model("Class",classSchema)