const { clientPromise } = require('./mongodb');
const bcrypt = require('bcryptjs');

exports.handler = async (event, context) => {
  try {
    const client = await clientPromise;
    const db = client.db('mpano_courier');
    
    if (event.httpMethod === 'POST') {
      const { username, password } = JSON.parse(event.body);
      
      const user = await db.collection('users').findOne({ username });
      
      if (!user) {
        return {
          statusCode: 401,
          body: JSON.stringify({ error: 'Invalid credentials' })
        };
      }
      
      const isValid = await bcrypt.compare(password, user.password);
      
      if (!isValid) {
        return {
          statusCode: 401,
          body: JSON.stringify({ error: 'Invalid credentials' })
        };
      }
      
      return {
        statusCode: 200,
        body: JSON.stringify({ 
          success: true, 
          message: 'Login successful',
          user: { id: user._id, username: user.username }
        })
      };
    }
    
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
