import express from 'express';
import Complaint from '../models/Complaint.model.js'; 
import User from '../models/User.model.js';

const router = express.Router();

// ---------------------------------------------------------
// 1. GET COMPLAINTS
// ---------------------------------------------------------
router.get('/', async (req, res) => {
  try {
    const { role, userId, department, complaintId } = req.query;
    let query = {};

    // A. Fetch Single Complaint (Detailed View)
    if (complaintId) {
      const complaint = await Complaint.findById(complaintId)
        .populate('userId', 'name phone')
        .populate('assignedBy', 'name department'); // <--- Show Officer details
      if (!complaint) return res.status(404).json({ message: "Not found" });
      return res.status(200).json([complaint]); 
    }

    // B. Role-Based Filtering
    if (role === 'citizen') {
      query.userId = userId;
    } else if (role === 'officer') {
      if (department) query.category = department;
    } else if (role === 'worker') {
      query.assignedTo = userId;
    } 

    // Fetch List
    const complaints = await Complaint.find(query)
      .populate('userId', 'name phone')          // Show Citizen Info
      .populate('assignedBy', 'name department') // Show Officer Info
      .sort({ createdAt: -1 });
      
    res.status(200).json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------------------------------------------------
// 2. GET WORKERS
// ---------------------------------------------------------
router.get('/workers', async (req, res) => {
  try {
    const { department } = req.query;
    const workers = await User.find({ role: 'worker', department: department });
    const workerList = workers.map(w => ({ _id: w._id, name: w.name }));
    res.status(200).json(workerList);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------------------------------------------------
// 3. CREATE COMPLAINT
// ---------------------------------------------------------
router.post('/', async (req, res) => {
  try {
    const newComplaint = new Complaint(req.body);
    const savedComplaint = await newComplaint.save();
    res.status(200).json(savedComplaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------------------------------------------------------
// 4. UPDATE COMPLAINT
// ---------------------------------------------------------
router.put('/:id', async (req, res) => {
  try {
    const { status, assignedTo, assignedBy, resolutionImageUrl } = req.body;
    const updateData = {};

    if (status) updateData.status = status;
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (assignedBy) updateData.assignedBy = assignedBy; // <--- Store who assigned it
    if (resolutionImageUrl) updateData.resolutionImageUrl = resolutionImageUrl;

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { $set: updateData }, 
      { new: true } 
    );

    if (!updatedComplaint) return res.status(404).json({ message: "Not found" });

    res.status(200).json(updatedComplaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Complaint deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;