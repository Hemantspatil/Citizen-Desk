import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // New Fields for Contact Info
  phone: { type: String, required: true },
  address: { type: String, required: true },
  
  // Updated Roles to include Worker
  role: { 
    type: String, 
    enum: ['citizen', 'officer', 'worker', 'admin'], 
    default: 'citizen' 
  },
  
  // Specific Departments (Used for Officers & Workers)
  // These match the categories in the Complaint model
  department: { 
    type: String, 
    enum: [
      'Electricity', 
      'Sanitation', 
      'Public Works', 
      'Drainage', 
      'Other'
    ],
    // Only required if role is officer or worker, but we keep it optional to simplify validation
  }
});

export default mongoose.model('User', UserSchema);