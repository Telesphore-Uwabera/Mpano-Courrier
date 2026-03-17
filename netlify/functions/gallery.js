const { clientPromise } = require('./mongodb');
const { ObjectId } = require('mongodb');

exports.handler = async (event, context) => {
  try {
    const client = await clientPromise;
    const db = client.db('mpano_courier');
    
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
    
    if (event.httpMethod === 'POST') {
      const { caption, image_path } = JSON.parse(event.body);
      
      const galleryItem = {
        caption,
        image_path,
        uploaded_at: new Date()
      };
      
      const result = await db.collection('gallery').insertOne(galleryItem);
      
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true, 
          message: 'Image added successfully',
          id: result.insertedId 
        })
      };
    }
    
    if (event.httpMethod === 'DELETE') {
      const { id } = event.queryStringParameters;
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
