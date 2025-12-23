const Listing=require("../models/listing");
const {listingSchema}=require("../schema.js");


module.exports.index=async (req,res)=>{
   const allListings=await Listing.find({});
   res.render("listings/index",{allListings});
};


module.exports.renderNewForm=(req,res)=>{
    console.log(req.user);
    res.render("listings/new.ejs");
 };

 module.exports.showListing=async (req,res)=>{
    let {id}=req.params;
    const listing= await Listing.findById(id)
    .populate({
        path:"reviews",
        populate:{
           path:"author", //author must be printed along with his review
        },
    })
    .populate("owner");

    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    // console.log(listing);
     res.render("listings/show.ejs",{listing});
};


module.exports.createListing=async(req,res,next)=>{
    if (!req.file) {
        req.flash("error", "Image file is required");
        return res.redirect("/listings/new");
    }
    let url=req.file.path;
    let filename=req.file.filename;
    
    const newListing=new Listing(req.body.listing);
    console.log(req.user);
    newListing.owner=req.user._id;
    newListing.image={url,filename};
    await newListing.save();
    req.flash("success","New Listing Created!");
    return res.redirect("/listings");
    
};

module.exports.renderEditForm=async(req,res)=>{
    let {id}=req.params;
     const listing= await Listing.findById(id);
      if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
     return res.render("listings/edit.ejs",{listing});
};

module.exports.updateListing=async(req,res)=>{
    
        let {id}=req.params;
        // Find listing first
        let listing = await Listing.findById(id);
        // Update normal fields
        listing.title = req.body.listing.title;
        listing.price = req.body.listing.price;
        listing.description = req.body.listing.description;

        // ✅ Only update image if user uploaded a new one
        if (req.file) {
            listing.image = { url: req.file.path, filename: req.file.filename };
        }

        await listing.save();
         req.flash("success","Listing Updated!");
         res.redirect(`/listings/${id}`);
};

module.exports.destroyListing=async (req,res)=>{
    let {id}=req.params;
     let deletedListing= await Listing.findByIdAndDelete(id);
     console.log("deletedListing");
     req.flash("success","Listing Deleted!");
     res.redirect("/listings");
};