if(process.env.NODE_ENV !="production"){//so that we don t upload it in github
    require("dotenv").config();
}
console.log(process.env.SECRET);

const express=require("express");
const app=express();
const mongoose=require("mongoose");
const path=require("path");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const ExpressError=require("./utils/ExpressError.js");
const session=require("express-session");
const MongoStore = require("connect-mongo");

const flash=require("connect-flash");
const passport=require("passport");//for authentication
const localStrategy=require("passport-local");//for authentication
const User=require("./models/user.js");

const listingRouter=require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");
const userRouter=require("./routes/user.js")



const dbUrl=process.env.ATLASDB_URL;
console.log(process.env.ATLASDB_URL);

main()
.then(()=>{
    console.log("connected to DB");
    app.listen(8080,()=>{
        console.log("Server is listening on port 8080");
    });
})
.catch(err =>{
    console.log(err);
});

async function main(){
    await mongoose.connect(dbUrl);
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

const store=MongoStore.create({
    mongoUrl:dbUrl,
});

store.on("error",(err)=>{
    console.log("session store error",err);
});

//Implemeting express session 
const sessionOptions={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:false,
    cookie:{
        expires:Date.now()+ 7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
       httpOnly:true,
    },
};

// app.get("/",(req,res)=>{
//     res.send("Hi,I am root");
// });


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());//we use this so that user dont need to signin again n again
passport.use(new localStrategy(User.authenticate()));//it handles signin and signup


passport.serializeUser(User.serializeUser());//store user related info in the session 
passport.deserializeUser(User.deserializeUser());//destore user related info from the session

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    console.log(res.locals.success);
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
});

// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"stokivic@gmail.com",
//         username:"delta-student"
//     });

//     let registeredUser=await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
// });


app.use("/listings",listingRouter);//route
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);




// app.get("/testlisting",async(req,res)=>{
//     let samplelisting=new Listing({
//         title:"My New Villa",
//         description:"By The Beach",
//         price:1200,
//         location:"Calangute,Goa",
//         country:"India"
//     });
//      await samplelisting.save();
//      console.log("sample was saved");
//      res.send("successful testing");
// });
app.all("*",(req,res,next) =>{
    next(new ExpressError(404,"Page Not found!"));
});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong!"}=err;//deconstructing the express error
    if (!res.headersSent) {
        res.status(statusCode).render("error.ejs",{ message });
    } else {
        console.error("Headers already sent", err);
    }
});