const { clientPromise } = require('./mongodb');

exports.handler = async (event, context) => {
  try {
    const client = await clientPromise;
    const db = client.db('mpano_courier');
    
    if (event.httpMethod === 'POST') {
      const { name, email, phone, company, movingTo, movingFrom, movingDate, message } = JSON.parse(event.body);
      
      const enquiry = {
        name,
        email,
        phone,
        company,
        moving_to: movingTo,
        moving_from: movingFrom,
        moving_date: movingDate ? new Date(movingDate) : null,
        message,
        created_at: new Date()
      };
      
      const result = await db.collection('enquiries').insertOne(enquiry);
      
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true, 
          message: 'Enquiry submitted successfully',
          id: result.insertedId 
        })
      };
    }
    
    if (event.httpMethod === 'GET') {
      const enquiries = await db.collection('enquiries')
        .find({})
        .sort({ created_at: -1 })
        .toArray();
      
      return {
        statusCode: 200,
        body: JSON.stringify(enquiries)
      };
    }
    
    if (event.httpMethod === 'DELETE') {
      const { id } = event.queryStringParameters;
      await db.collection('enquiries').deleteOne({ _id: new ObjectId(id) });
      
      return {
        statusCode: 200,
        body: JSON.stringify({ success: true, message: 'Enquiry deleted successfully' })
      };
    }
    
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
