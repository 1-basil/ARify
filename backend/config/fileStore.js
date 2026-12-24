import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import mongoose from 'mongoose';

// Uploads live in MongoDB (GridFS) because Render's free disk is wiped on every deploy.
export const getBucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'productFiles' });

export const saveFile = async (file, contentType) => {
  const upload = getBucket().openUploadStream(file.originalname, { metadata: { contentType } });
  await pipeline(Readable.from([file.buffer]), upload);
  return upload.id;
};

export const deleteFiles = async (ids) => {
  const results = await Promise.allSettled(ids.map((id) => getBucket().delete(id)));
  results
    .filter((result) => result.status === 'rejected')
    .forEach((result) => console.error('Could not delete stored file:', result.reason.message));
};
