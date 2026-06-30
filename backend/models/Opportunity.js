import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add an opportunity title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      enum: ['Environment', 'Education', 'Health', 'Community', 'Disaster Relief', 'Other'],
      default: 'Other',
    },
    date: {
      type: Date,
      required: [true, 'Please add a date'],
    },
    time: {
      type: String,
      required: [true, 'Please add a time'],
    },
    location: {
      type: String,
      required: [true, 'Please add a location'],
      default: 'Remote',
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    organizer: {
      type: String,
      required: [true, 'Please add an organizer name'],
    },
    spots: {
      type: Number,
      required: [true, 'Please add the number of available spots'],
      min: [1, 'Must have at least 1 spot'],
    },
    registeredVolunteers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Opportunity = mongoose.model('Opportunity', opportunitySchema);
export default Opportunity;
