import mongoose from 'mongoose';
import ProductModel from '../models/productModel.js';
import { deleteFiles, getBucket, saveFile } from '../config/fileStore.js';
import { asText } from '../utils/validation.js';

const FILE_FIELDS = ['image', 'glbModel', 'usdzModel'];

const startsWith = (buffer, signature, offset = 0) =>
  buffer.subarray(offset, offset + signature.length).equals(Buffer.from(signature, 'latin1'));

// The content type comes from the bytes, never from what the client claims.
const detectType = {
  image: (buffer) => {
    if (startsWith(buffer, '\x89PNG\r\n\x1a\n')) return 'image/png';
    if (startsWith(buffer, '\xff\xd8\xff')) return 'image/jpeg';
    if (startsWith(buffer, 'RIFF') && startsWith(buffer, 'WEBP', 8)) return 'image/webp';
    return null;
  },
  glbModel: (buffer) => (startsWith(buffer, 'glTF') ? 'model/gltf-binary' : null),
  usdzModel: (buffer) => (startsWith(buffer, 'PK\x03\x04') ? 'model/vnd.usdz+zip' : null),
};

const FILE_ERRORS = {
  image: 'Image must be a PNG, JPG or WEBP file',
  glbModel: 'Android model must be a valid GLB file',
  usdzModel: 'iOS model must be a valid USDZ file',
};

const fail = (res, status, message) => res.status(status).json({ success: false, message });

const fileUrl = (id) => `/api/products/files/${id}`;

const toJson = (product) => ({
  id: product.id,
  name: product.name,
  description: product.description,
  category: product.category,
  price: product.price,
  isNew: product.isNewArrival,
  image: fileUrl(product.image),
  modelUrl: fileUrl(product.glbModel),
  iosModelUrl: fileUrl(product.usdzModel),
  createdBy: String(product.createdBy),
  createdAt: product.createdAt,
});

const readFields = (body = {}) => {
  const fields = {};
  for (const key of ['name', 'description', 'category']) {
    if (key in body) fields[key] = asText(body[key]);
  }
  if ('price' in body) fields.price = body.price === '' ? undefined : body.price;
  if ('isNew' in body) fields.isNewArrival = String(body.isNew) === 'true';
  return fields;
};

const findProduct = async (id) => (mongoose.isValidObjectId(id) ? ProductModel.findById(id) : null);

export const listProducts = async (req, res) => {
  const products = await ProductModel.find().sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, products: products.map(toJson) });
};

export const getProduct = async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return fail(res, 404, 'Product not found');
  return res.json({ success: true, product: toJson(product) });
};

export const createProduct = async (req, res) => {
  const files = [];
  for (const field of FILE_FIELDS) {
    const file = req.files?.[field]?.[0];
    if (!file) return fail(res, 400, 'Image, GLB and USDZ files are all required');
    const contentType = detectType[field](file.buffer);
    if (!contentType) return fail(res, 400, FILE_ERRORS[field]);
    files.push({ field, file, contentType });
  }

  const product = new ProductModel({ ...readFields(req.body), createdBy: req.userId });
  await product.validate(['name', 'description', 'category', 'price']);

  const saved = [];
  try {
    for (const { field, file, contentType } of files) {
      const id = await saveFile(file, contentType);
      saved.push(id);
      product[field] = id;
    }
    await product.save();
  } catch (error) {
    await deleteFiles(saved);
    throw error;
  }
  return res.status(201).json({ success: true, message: 'Product created', product: toJson(product) });
};

export const updateProduct = async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return fail(res, 404, 'Product not found');
  if (String(product.createdBy) !== req.userId) return fail(res, 403, 'You can only edit your own products');

  product.set(readFields(req.body));
  await product.save();
  return res.json({ success: true, message: 'Product updated', product: toJson(product) });
};

export const deleteProduct = async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return fail(res, 404, 'Product not found');
  if (String(product.createdBy) !== req.userId) return fail(res, 403, 'You can only delete your own products');

  await product.deleteOne();
  await deleteFiles(FILE_FIELDS.map((field) => product[field]));
  return res.json({ success: true, message: 'Product deleted' });
};

export const getFile = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.fileId)) return fail(res, 404, 'File not found');
  const id = new mongoose.Types.ObjectId(req.params.fileId);
  const [file] = await getBucket().find({ _id: id }).toArray();
  if (!file) return fail(res, 404, 'File not found');

  res.set({
    'Content-Type': file.metadata.contentType,
    'Content-Length': String(file.length),
    'Cache-Control': 'public, max-age=31536000, immutable',
  });
  return getBucket().openDownloadStream(id).on('error', next).pipe(res);
};
