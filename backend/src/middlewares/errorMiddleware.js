export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Marshrut topilmadi: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Serverda ichki xatolik yuz berdi';

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Noto‘g‘ri JSON formati yuborildi';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'So‘rov hajmi belgilangan me’yordan katta';
  } else if (err.code === '23505') {
    statusCode = 409;
    message = 'Bu ma’lumot avval ro‘yxatdan o‘tgan';
  } else if (err.code === '22P02') {
    statusCode = 400;
    message = 'Noto‘g‘ri ID yoki ma’lumot formati';
  } else if (err.code === '22001') {
    statusCode = 400;
    message = 'Kiritilgan matn belgilangan uzunlikdan oshib ketdi';
  } else if (err.code === '22003') {
    statusCode = 400;
    message = 'Kiritilgan raqam belgilangan chegaradan oshib ketdi';
  } else if (err.code === '23503') {
    statusCode = 400;
    message = 'Bog‘liq yozuv topilmadi';
  } else if (err.code === '23514') {
    statusCode = 400;
    message = 'Kiritilgan qiymat talabga mos emas';
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({ message });
}
