const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

async function clearAll() {
  await mongoose.connect('mongodb://localhost:27017/lung-cancer-detection');
  const result = await mongoose.connection.collection('scans').deleteMany({});
  console.log('Deleted', result.deletedCount, 'scan records from database');
  
  // Clear upload files
  const uploadsDir = path.join(__dirname, 'uploads');
  const files = fs.readdirSync(uploadsDir);
  let count = 0;
  for (const file of files) {
    if (file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.jpeg')) {
      fs.unlinkSync(path.join(uploadsDir, file));
      count++;
    }
  }
  console.log('Deleted', count, 'uploaded files');
  
  await mongoose.disconnect();
  console.log('Done!');
}

clearAll().catch(console.error);
