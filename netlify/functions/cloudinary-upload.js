const { clientPromise } = require('./mongodb');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

exports.handler = async (event, context) => {
  try {
    const client = await clientPromise;
    const db = client.db('mpano_courier');
    
    if (event.httpMethod === 'POST') {
      // Handle image upload
      const { image, caption } = JSON.parse(event.body);
      
      // Upload image to Cloudinary
      const result = await cloudinary.uploader.upload(image, {
        folder: 'mpano-gallery',
        resource_type: 'auto'
      });
      
      // Save to MongoDB
      const galleryItem = {
        caption,
        image_path: result.secure_url,
        public_id: result.public_id,
        uploaded_at: new Date()
      };
      
      const insertResult = await db.collection('gallery').insertOne(galleryItem);
      
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true, 
          message: 'Image uploaded successfully',
          id: insertResult.insertedId,
          url: result.secure_url
        })
      };
    }
    
    if (event.httpMethod === 'GET') {
      const gallery = await db.collection('gallery')
        .find({})
        .sort({ uploaded_at: -1 })
        .toArray();
      
      return {
        statusCode: 200,
        body: JSON.stringify(gallery)
      };
    }
    
    if (event.httpMethod === 'DELETE') {
      const { id } = event.queryStringParameters;
      
      // Get image info from MongoDB
      const image = await db.collection('gallery').findOne({ _id: new ObjectId(id) });
      
      if (image && image.public_id) {
        // Delete from Cloudinary
        await cloudinary.uploader.destroy(image.public_id);
      }
      
      // Delete from MongoDB
      await db.collection('gallery').deleteOne({ _id: new ObjectId(id) });
      
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true, message: 'Image deleted successfully' })
      };
    }
    
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
