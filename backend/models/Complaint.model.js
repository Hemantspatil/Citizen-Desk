import mongoose from 'mongoose';

const ComplaintSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  category: { 
    type: String, 
    enum: ['Electricity', 'Sanitation', 'Public Works', 'Drainage', 'Other'],
    required: true 
  },
  
  // Location
  ward: { type: String, required: true }, 
  address: { type: String, required: true },
  landmark: { type: String, required: true },
  
  imageUrl: { type: String }, // Before Photo
  
  // Updated Status Enum to include 'In Progress'
  status: { 
    type: String, 
    enum: ['Pending', 'Assigned', 'In Progress', 'Work Done', 'Resolved'], 
    default: 'Pending' 
  },
  
  resolutionImageUrl: { type: String }, // After Photo
  
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Citizen
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Worker
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Officer (New)
  
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Complaint', ComplaintSchema);