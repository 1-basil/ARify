import mongoose from 'mongoose';

export const CATEGORIES = ['Electronics', 'Household', 'Bottle', 'Furniture', 'Other'];

const fileId = { type: mongoose.Schema.Types.ObjectId, required: true };

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: [120, 'Name is too long'] },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description is too long'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Unknown category' },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      cast: 'Price must be a number',
    },
    isNewArrival: { type: Boolean, default: false },
    image: fileId,
    glbModel: fileId,
    usdzModel: fileId,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model('Product', productSchema);
