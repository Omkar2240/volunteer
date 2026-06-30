import mongoose from 'mongoose';

const hoursLogSchema = new mongoose.Schema(
  {
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
    },
    hours: {
      type: Number,
      required: [true, 'Please specify the number of hours'],
      min: [0.5, 'Hours logged must be at least 0.5'],
    },
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNotes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const HoursLog = mongoose.model('HoursLog', hoursLogSchema);
export default HoursLog;
