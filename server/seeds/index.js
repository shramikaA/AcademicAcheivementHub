const mongoose = require("mongoose")
const express = require("express");
const Class = require("../models/class")
const Student = require("../models/student")
const passport = require("passport");
const LocalStrategy = require("passport-local");

mongoose.connect("mongodb://localhost:27017/achievementsHub")

const db = mongoose.connection;
db.on("error", console.error.bind(console, "Connection Error:"));
db.on("open", () => {
  console.log("Database Connected");
});

const app = express();

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(Student.authenticate()));
passport.serializeUser(Student.serializeUser());
passport.deserializeUser(Student.deserializeUser());

const fs = require("fs")
const csvParser = require("csv-parser");

const result = [];

fs.createReadStream("/Users/ch_kushwanth/Documents/ITAdetails.csv")
  .pipe(csvParser())
  .on("data", (data) => {
    result.push(data);
  })
  .on("end", () => {
    //console.log(result);
    //console.log(result.length)
  });

/* fs.readFile("/Users/ch_kushwanth/Documents/ITAdetails.csv","utf-8",(err,data)=>{
    if(err) console.log(err)
    else{
        console.log(data)
    }
}) */

const seedDB = async ()=>{
    await Student.deleteMany({})

    for(let i=0;i<result.length;i++){
        const student = new Student({
            name:result[i].StudentName,
            department:result[i].BRANCH,
            passOutYear:2026,
            rollNumber:result[i].ROLLNO,
            section:"A",
            username : result[i].ROLLNO,
        })
        const password = result[i].ROLLNO
        await Student.register(student, password);
    }
}

seedDB().then(()=>{
    console.log("seeded data")
    db.close();
})