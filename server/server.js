const express = require("express");
const bodyParser = require("body-parser");
const Student = require("./models/student");
const Certifications = require("./models/certifications");
const cors = require("cors");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

//JWT TOKENS
const jwt = require('jsonwebtoken');


// DB Connections
const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/achievementsHub");
const db = mongoose.connection;
db.on("error", console.error.bind(console, "Connection Error:"));
db.on("open", () => {
  console.log("Database Connected");
});

const app = express();

// CORS Configuration (allow credentials for session cookies)
app.use(cors({
  origin: 'http://localhost:5173',  // Frontend URL
  credentials: true,  // Allow credentials (cookies)
}));

app.use(bodyParser.json({ limit: '100mb' }));

// Session Configuration (important for cookies)
const session = require("express-session");
const sessionConfig = {
  secret: "thisshouldbeabettersecret",
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,  // Prevent client-side JS from accessing cookies
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,  // 1-week expiration
  },
};
app.use(session(sessionConfig));
app.use(flash());

// Passport Configuration
const { storeReturnTo, isLoggedIn } = require("./middleware");
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(Student.authenticate()));
passport.serializeUser(Student.serializeUser());
passport.deserializeUser(Student.deserializeUser());

// Accessing Flash and Current User in Views
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

// API Routes
app.post('/api', async (req, res) => {
  const formData = req.body;
  const users = await Student.find({ department: formData.branch, passOutYear: formData.passYear, section: formData.section }).sort({rollNumber:1})
  res.json(users);
});

app.post('/api/getCertificates', async (req, res) => {
  const { rollNumber } = req.body;
  const certificates = await Certifications.find({ owner: rollNumber });
  const user = await Student.find({ rollNumber });
  res.json({ certificates, user });
});

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.sendStatus(403);

  const token = authHeader.split(' ')[1];  // Bearer <token>
  jwt.verify(token, 'thisisasecret', (err, decode) => {
    //if (err) return res.sendStatus(403);
    req.user = decode;
    next();
  });
};

app.post('/api/upload', verifyToken,async (req, res) => {
  const data = req.body;
  const noOfFiles = data[1].length
  console.log(noOfFiles)
  for(let i=0;i<noOfFiles;i++){
    const upload = new Certifications({
      owner:data[0].toUpperCase(),
      file : data[1][i],
      description : data[2],
    })
    await upload.save();
  }
  //await upload.save();
  res.json({ message: 'Data received successfully' });
});

// Register Route
app.post("/api/register", async (req, res) => {
  try {
    const { username, password, formData } = req.body;
    const { department, passOutYear, section, rollNumber, name } = formData;
    const studentUser = new Student({ username, name, department, passOutYear, section, rollNumber });
    await Student.register(studentUser, password);
    res.json({ message: 'User registered successfully' });
  } catch (e) {
    console.error(e);
    res.json({ error: 'Error registering user' });
  }
});

// Login Route
app.post('/api/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    //if (err) return next(err);
    if (!user) {
      return res.json({ message: 'Login failed' });
    }
    req.logIn(user, (err) => {
      //if (err) return next(err);

      // Generate JWT Token
    const token = jwt.sign({ id: user._id, username: user.username }, 'your_jwt_secret_key', { expiresIn: '1h' });

      // Send token to frontend
      res.json({ token, message: 'Login successful',user });
    });
  })(req, res, next);
});


// Middleware to check if token is valid
const checkAuth = (req, res) => {
  const token = req.headers['authorization']?.split(' ')[1]; // Extract token from Authorization header

  if (!token) {
    return res.status(401).json({ loggedIn: false, message: 'No token provided' });
  }
    // Verify token using the secret key
    jwt.verify(token, 'your_jwt_secret_key', (err, decoded) => {
      if (err) {
        return res.status(403).json({ loggedIn: false, message: 'Failed to authenticate token' });
      }
    // Token is valid, respond with loggedIn: true
    res.json({ loggedIn: true, user: decoded });
    });
};


// Check Authentication Status
app.get('/api/checkAuth', checkAuth);


// Logout Route
app.get("/api/logout", (req, res, next) => {
  localStorage.removeItem('token');
  localStorage.removeItem('userNumber');
  console.log('User logged out');
});

//Delete certificate
app.post("/api/delete",async(req,res)=>{
  const {item} = req.body
  await Certifications.deleteOne({file:item})
  res.json("recieved file to delete")
})

app.post('/api/changePassword', async(req, res)=> {
  Student.findByUsername(req.body.username, (err, user) => {
      if (err) {
          res.send(err);
      } else {
          user.changePassword(req.body.oldPassword, 
          req.body.newPassword, function (err) {
              if (err) {
                  res.send(err);
              } else {
                  res.send('Successfully changed password')
              }
          });
      }
  });
});

// Start Server
app.listen(8080, () => {
  console.log("server listening on port 8080");
});
