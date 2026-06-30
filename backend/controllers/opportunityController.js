import Opportunity from '../models/Opportunity.js';

// @desc    Get all opportunities
// @route   GET /api/opportunities
// @access  Public
export const getOpportunities = async (req, res) => {
  try {
    const { category, search, skill } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (skill) {
      query.requiredSkills = { $in: [new RegExp(skill, 'i')] };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const opportunities = await Opportunity.find(query)
      .populate('registeredVolunteers', 'name email skills')
      .sort({ date: 1 });

    res.json(opportunities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single opportunity by ID
// @route   GET /api/opportunities/:id
// @access  Public
export const getOpportunityById = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id)
      .populate('registeredVolunteers', 'name email skills');

    if (opportunity) {
      res.json(opportunity);
    } else {
      res.status(404).json({ message: 'Opportunity not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new opportunity
// @route   POST /api/opportunities
// @access  Private/Admin
export const createOpportunity = async (req, res) => {
  const { title, description, category, date, time, location, requiredSkills, organizer, spots } = req.body;

  try {
    const opportunity = new Opportunity({
      title,
      description,
      category,
      date,
      time,
      location,
      requiredSkills: requiredSkills || [],
      organizer,
      spots,
    });

    const createdOpportunity = await opportunity.save();
    res.status(201).json(createdOpportunity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an opportunity
// @route   PUT /api/opportunities/:id
// @access  Private/Admin
export const updateOpportunity = async (req, res) => {
  const { title, description, category, date, time, location, requiredSkills, organizer, spots } = req.body;

  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (opportunity) {
      opportunity.title = title || opportunity.title;
      opportunity.description = description || opportunity.description;
      opportunity.category = category || opportunity.category;
      opportunity.date = date || opportunity.date;
      opportunity.time = time || opportunity.time;
      opportunity.location = location || opportunity.location;
      opportunity.requiredSkills = requiredSkills || opportunity.requiredSkills;
      opportunity.organizer = organizer || opportunity.organizer;
      opportunity.spots = spots || opportunity.spots;

      const updatedOpportunity = await opportunity.save();
      res.json(updatedOpportunity);
    } else {
      res.status(404).json({ message: 'Opportunity not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an opportunity
// @route   DELETE /api/opportunities/:id
// @access  Private/Admin
export const deleteOpportunity = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (opportunity) {
      await Opportunity.deleteOne({ _id: req.params.id });
      res.json({ message: 'Opportunity removed' });
    } else {
      res.status(404).json({ message: 'Opportunity not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sign up volunteer for opportunity
// @route   POST /api/opportunities/:id/signup
// @access  Private
export const signUpForOpportunity = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    // Check if user is already signed up
    const isAlreadySignedUp = opportunity.registeredVolunteers.includes(req.user._id);
    if (isAlreadySignedUp) {
      return res.status(400).json({ message: 'You are already registered for this opportunity' });
    }

    // Check if spots are available
    if (opportunity.registeredVolunteers.length >= opportunity.spots) {
      return res.status(400).json({ message: 'No spots available for this opportunity' });
    }

    // Register user
    opportunity.registeredVolunteers.push(req.user._id);
    await opportunity.save();

    res.json({ message: 'Successfully signed up for opportunity', opportunity });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Withdraw volunteer from opportunity
// @route   POST /api/opportunities/:id/withdraw
// @access  Private
export const withdrawFromOpportunity = async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    // Check if user is registered
    const index = opportunity.registeredVolunteers.indexOf(req.user._id);
    if (index === -1) {
      return res.status(400).json({ message: 'You are not registered for this opportunity' });
    }

    // Remove user
    opportunity.registeredVolunteers.splice(index, 1);
    await opportunity.save();

    res.json({ message: 'Successfully withdrawn from opportunity', opportunity });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
