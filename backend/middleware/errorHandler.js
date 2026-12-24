import multer from 'multer';

export const notFound = (req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
};

// Express identifies error handlers by their four arguments.
export const errorHandler = (error, req, res, _next) => {
  if (res.headersSent) {
    res.destroy();
    return;
  }

  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge ? 'File is too large (maximum 10MB each)' : error.message,
    });
  }
  if (error.name === 'ValidationError') {
    const [first] = Object.values(error.errors);
    return res.status(400).json({ success: false, message: first.message });
  }

  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    success: false,
    message: status >= 500 ? 'Something went wrong. Please try again.' : error.message,
  });
};
