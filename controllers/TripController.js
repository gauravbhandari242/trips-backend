const Trip = require('../models/Trip');

// 1. GET TRIPS (Aapka current code)
exports.getTrips = async (req, res) => {
  try {
    const { search } = req.query;
    let filter = {};

    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search.trim(), 'i'); 
      filter = {
        $or: [
          { title: { $regex: searchRegex } },
          { location: { $regex: searchRegex } },
          { tags: { $in: [searchRegex] } }
        ]
      };
    }

    const trips = await Trip.find(filter).sort({ createdAt: -1 });
    console.log(`🔍 Searching for: "${search}" | Found: ${trips.length}`);

    res.status(200).json({ success: true, count: trips.length, data: trips });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 2. ADD TRIP (Ye zaroori hai error hatane ke liye)
exports.addTrip = async (req, res) => {
  try {
    const trip = await Trip.create(req.body);
    console.log(`✅ Trip Created: ${trip.title}`);
    res.status(201).json({ success: true, data: trip });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};