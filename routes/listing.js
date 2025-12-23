const express=require("express");
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const {listingSchema,reviewSchema}=require("../schema.js");
const ExpressError=require("../utils/ExpressError.js");
const Listing=require("../models/listing");
const {isLoggedIn, isOwner,validateListing}=require("../middleware.js");

const listingController=require("../controllers/listings.js");
const multer  = require('multer');
const {storage}=require("../cloudConfig.js");
const upload = multer({storage });



//Route.route concept
router
.route("/")
.get(wrapAsync(listingController.index))
.post(
    isLoggedIn,
        upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing)
);

//New Route
router.get("/new",isLoggedIn,listingController.renderNewForm);   


router
.route("/:id")
.get(wrapAsync(listingController.showListing))
.put(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing))
.delete(isLoggedIn,wrapAsync(listingController.destroyListing));


//Edit Route
router.get(
    "/:id/edit",
    isLoggedIn,
    wrapAsync(listingController.renderEditForm)
);

module.exports=router;

//INDEX ROUTE
// router.get("/",wrapAsync(listingController.index));


//SHOW Route
// router.get(
//     "/:id",
//     wrapAsync(listingController.showListing)
// );

//Create Route
// router.post(
//     "/",
//     isLoggedIn,
//     validateListing,
//     wrapAsync(listingController.createListing)
// );


    
//Update Route
// router.put("/:id",
//     isLoggedIn,
    
//     validateListing,
//     wrapAsync(listingController.updateListing)
// );

//Delete Route
// router.delete("/:id",
//     isLoggedIn,
    
//     wrapAsync(listingController.destroyListing)
// );

