import mongoose from 'mongoose';

const socialLinkSubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    iconKey: { type: String, default: 'globe', trim: true, maxlength: 50 },
  },
  { _id: false }
);

const highlightSubSchema = new mongoose.Schema(
  {
    code: { type: String, default: '', trim: true, maxlength: 16 },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { _id: false }
);

const interestSubSchema = new mongoose.Schema(
  {
    code: { type: String, default: '', trim: true, maxlength: 16 },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    detail: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { _id: false }
);

const portfolioProfileSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    professionalTitle: { type: String, required: true, trim: true, maxlength: 160 },
    heroGreeting: { type: String, default: 'Welcome to my portfolio', trim: true, maxlength: 120 },
    shortIntroduction: { type: String, required: true, trim: true, maxlength: 1000 },
    aboutHeadline: { type: String, default: 'Who I Am', trim: true, maxlength: 120 },
    aboutDescription: { type: String, required: true, trim: true, maxlength: 5000 },
    philosophyQuote: { type: String, default: '', trim: true, maxlength: 600 },
    locationBadge: { type: String, default: '', trim: true, maxlength: 120 },
    profileImage: { type: String, default: '', trim: true, maxlength: 500 },
    aboutImage: { type: String, default: '', trim: true, maxlength: 500 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    location: { type: String, default: '', trim: true, maxlength: 160 },
    socialLinks: { type: [socialLinkSubSchema], default: [] },
    highlights: { type: [highlightSubSchema], default: [] },
    whatIBuild: { type: [highlightSubSchema], default: [] },
    interests: { type: [interestSubSchema], default: [] },
    journeyText: { type: String, default: '', trim: true, maxlength: 4000 },
    drivesMeText: { type: String, default: '', trim: true, maxlength: 3000 },
    developmentApproachText: { type: String, default: '', trim: true, maxlength: 3000 },
    beyondCodingText: { type: String, default: '', trim: true, maxlength: 3000 },
    futureDirectionText: { type: String, default: '', trim: true, maxlength: 3000 },
    collaborationIntro: { type: String, default: '', trim: true, maxlength: 1500 },
    availabilityNote: { type: String, default: '', trim: true, maxlength: 200 },
    responseTime: { type: String, default: '', trim: true, maxlength: 120 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
  },
  {
    timestamps: true,
    collection: 'portfolio_profiles',
  }
);

export const PortfolioProfile =
  mongoose.models.PortfolioProfile ||
  mongoose.model('PortfolioProfile', portfolioProfileSchema);
