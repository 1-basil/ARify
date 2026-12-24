import multer from 'multer';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 3, fields: 10 },
});

export const productFiles = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'glbModel', maxCount: 1 },
  { name: 'usdzModel', maxCount: 1 },
]);
