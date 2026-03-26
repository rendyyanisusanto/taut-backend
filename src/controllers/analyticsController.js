const { Link, LinkClick, BioPage, BioLink, BioLinkClick } = require('../models');
const { sendResponse } = require('../utils/response');
const catchAsync = require('../utils/catchAsync');
const sequelize = require('../config/database');

exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  // Total Links
  const totalLinks = await Link.count({ where: { user_id: userId } });

  // Total Link Clicks
  const links = await Link.findAll({ where: { user_id: userId }, attributes: ['id', 'click_count'] });
  const totalLinkClicks = links.reduce((sum, link) => sum + link.click_count, 0);
  const linkIds = links.map(l => l.id);

  // Top Links
  const topLinks = await Link.findAll({
    where: { user_id: userId },
    order: [['click_count', 'DESC']],
    limit: 5
  });

  // Recent Activity (Last 7 days clicks) - Chart.js friendly
  const startOfLast7Days = new Date();
  startOfLast7Days.setDate(startOfLast7Days.getDate() - 7);
  startOfLast7Days.setHours(0,0,0,0);

  const clicksByDay = await LinkClick.findAll({
    where: {
      link_id: linkIds,
      clicked_at: { [sequelize.Sequelize.Op.gte]: startOfLast7Days }
    },
    attributes: [
      [sequelize.fn('DATE', sequelize.col('clicked_at')), 'date'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'clicks']
    ],
    group: [sequelize.fn('DATE', sequelize.col('clicked_at'))],
    order: [[sequelize.fn('DATE', sequelize.col('clicked_at')), 'ASC']],
    raw: true
  });

  // Format array for Chart.js [ { date: '2023-11-01', clicks: 10 }, ... ]
  // Needs 7 days mapped out even if 0
  const chartData = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfLast7Days);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const found = clicksByDay.find(c => c.date === dateStr);
    chartData.push({
      date: dateStr,
      clicks: found ? parseInt(found.clicks) : 0
    });
  }

  // Device Types Analytics
  const devices = await LinkClick.findAll({
    where: { link_id: linkIds },
    attributes: [
      'device_type',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['device_type'],
    raw: true
  });

  // Bio Stats
  const bio = await BioPage.findOne({ where: { user_id: userId }, include: [{model: BioLink, as: 'links'}] });
  let totalBioLinkClicks = 0;
  if (bio && bio.links) {
    totalBioLinkClicks = bio.links.reduce((sum, link) => sum + link.click_count, 0);
  }

  sendResponse(res, 200, 'Dashboard Stats', {
    totalLinks,
    totalLinkClicks,
    totalBioLinkClicks,
    topLinks,
    chartData: {
      labels: chartData.map(d => d.date),
      data: chartData.map(d => d.clicks)
    },
    deviceStats: {
      labels: devices.map(d => d.device_type || 'Unknown'),
      data: devices.map(d => parseInt(d.count))
    }
  });
});
