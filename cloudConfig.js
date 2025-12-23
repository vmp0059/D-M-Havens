const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');



//configuration so that the user acces the cloud b4 uploading the image
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});


const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'DnMHavens_DEV',
    allowed_Formats: ["png","jpg","jpeg"] ,// supports promises as well
     },
});

module.exports={
    cloudinary,
    storage,
};