exports.status = (req, res) => {
  res.json({
    status: 'ok',
    service: 'Chinese Learning Gamified App',
    timestamp: Date.now(),
  });
};
