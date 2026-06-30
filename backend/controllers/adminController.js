import User from '../models/User.js';
import Opportunity from '../models/Opportunity.js';
import HoursLog from '../models/HoursLog.js';

// @desc    Get Admin Dashboard Stats (Metrics & Chart Data)
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (req, res) => {
  try {
    // 1. Core Metrics
    const totalVolunteers = await User.countDocuments({ role: 'volunteer' });
    const totalOpportunities = await Opportunity.countDocuments();
    const pendingHoursCount = await HoursLog.countDocuments({ status: 'pending' });

    const approvedHoursData = await HoursLog.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$hours' } } },
    ]);
    const totalApprovedHours = approvedHoursData.length > 0 ? approvedHoursData[0].total : 0;

    // 2. Opportunities by Category (for Donut Chart)
    const categoryData = await Opportunity.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    // Format: { name: category, value: count }
    const categoriesBreakdown = categoryData.map((item) => ({
      name: item._id,
      value: item.count,
    }));

    // 3. Monthly Approved Hours (for Bar Chart)
    // We'll aggregate approved hours by month for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyData = await HoursLog.aggregate([
      {
        $match: {
          status: 'approved',
          date: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          totalHours: { $sum: '$hours' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Format monthly data for the chart
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyHoursBreakdown = [];
    
    // Generate last 6 months slots to ensure 0s are filled
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const month = d.getMonth() + 1; // 1-indexed
      
      const match = monthlyData.find(
        (m) => m._id.year === year && m._id.month === month
      );
      
      monthlyHoursBreakdown.push({
        name: monthNames[d.getMonth()],
        hours: match ? match.totalHours : 0,
      });
    }

    // 4. Skills Distribution (for Horizontal Bar Chart)
    const volunteers = await User.find({ role: 'volunteer' }, 'skills');
    const skillsCount = {};
    volunteers.forEach((v) => {
      v.skills.forEach((skill) => {
        const trimmed = skill.trim();
        if (trimmed) {
          skillsCount[trimmed] = (skillsCount[trimmed] || 0) + 1;
        }
      });
    });

    const skillsDistribution = Object.keys(skillsCount)
      .map((skill) => ({
        name: skill,
        count: skillsCount[skill],
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5 skills

    res.json({
      metrics: {
        totalVolunteers,
        totalOpportunities,
        totalApprovedHours,
        pendingHoursCount,
      },
      charts: {
        categoriesBreakdown,
        monthlyHoursBreakdown,
        skillsDistribution,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all volunteers with their details and total hours
// @route   GET /api/admin/volunteers
// @access  Private/Admin
export const getVolunteersList = async (req, res) => {
  try {
    const volunteers = await User.find({ role: 'volunteer' }).select('-password');
    
    // For each volunteer, calculate their total approved hours
    const volunteersWithHours = await Promise.all(
      volunteers.map(async (volunteer) => {
        const hoursData = await HoursLog.aggregate([
          { $match: { volunteer: volunteer._id, status: 'approved' } },
          { $group: { _id: null, total: { $sum: '$hours' } } },
        ]);
        const totalHours = hoursData.length > 0 ? hoursData[0].total : 0;
        
        return {
          ...volunteer.toObject(),
          totalHours,
        };
      })
    );

    res.json(volunteersWithHours);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Log hours for an opportunity (Volunteer submits for approval)
// @route   POST /api/admin/hours/log
// @access  Private
export const logHours = async (req, res) => {
  const { opportunityId, hours, date, notes } = req.body;

  try {
    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    const log = new HoursLog({
      volunteer: req.user._id,
      opportunity: opportunityId,
      hours,
      date: date || new Date(),
      status: 'pending',
      adminNotes: notes || '',
    });

    const createdLog = await log.save();
    res.status(201).json(createdLog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all pending hours logs
// @route   GET /api/admin/hours/pending
// @access  Private/Admin
export const getPendingHours = async (req, res) => {
  try {
    const pendingLogs = await HoursLog.find({ status: 'pending' })
      .populate('volunteer', 'name email')
      .populate('opportunity', 'title category')
      .sort({ createdAt: -1 });

    res.json(pendingLogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve logged hours
// @route   PUT /api/admin/hours/:id/approve
// @access  Private/Admin
export const approveHours = async (req, res) => {
  const { adminNotes } = req.body;

  try {
    const log = await HoursLog.findById(req.params.id);

    if (log) {
      if (log.status !== 'pending') {
        return res.status(400).json({ message: `Log already ${log.status}` });
      }

      log.status = 'approved';
      if (adminNotes) log.adminNotes = adminNotes;

      const updatedLog = await log.save();
      res.json(updatedLog);
    } else {
      res.status(404).json({ message: 'Hours log not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Reject logged hours
// @route   PUT /api/admin/hours/:id/reject
// @access  Private/Admin
export const rejectHours = async (req, res) => {
  const { adminNotes } = req.body;

  try {
    const log = await HoursLog.findById(req.params.id);

    if (log) {
      if (log.status !== 'pending') {
        return res.status(400).json({ message: `Log already ${log.status}` });
      }

      log.status = 'rejected';
      if (adminNotes) log.adminNotes = adminNotes;

      const updatedLog = await log.save();
      res.json(updatedLog);
    } else {
      res.status(404).json({ message: 'Hours log not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's logged hours list
// @route   GET /api/admin/hours/my
// @access  Private
export const getMyLoggedHours = async (req, res) => {
  try {
    const logs = await HoursLog.find({ volunteer: req.user._id })
      .populate('opportunity', 'title category date location')
      .sort({ date: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
