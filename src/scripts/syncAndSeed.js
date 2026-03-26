require('dotenv').config();
const { sequelize, Theme } = require('../models');

async function syncAndSeed() {
  try {
    console.log('Synchronizing Database...');
    const isProduction = process.env.NODE_ENV === 'production';
    await sequelize.sync({ force: !isProduction, alter: isProduction }); 
    console.log('Database synced successfully!');

    console.log('Seeding Default Themes...');
    const themes = [
      {
        name: 'Minimal Clean',
        slug: 'minimal-clean',
        key: 'ThemeMinimalClean',
        category: 'standard',
        short_description: 'A clean and professional minimal white theme.',
        price: 0,
        is_free: true,
        is_active: true,
        sort_order: 1
      },
      {
        name: 'Glass Blue',
        slug: 'glass-blue',
        key: 'ThemeGlassBlue',
        category: 'animated',
        short_description: 'Modern glassmorphism effect with blue gradients.',
        price: 0,
        is_free: true,
        is_active: true,
        sort_order: 2
      },
      {
        name: 'Dark Neon',
        slug: 'dark-neon',
        key: 'ThemeDarkNeon',
        category: 'standard',
        short_description: 'Futuristic dark mode with neon glowing accents.',
        price: 0,
        is_free: true,
        is_active: true,
        sort_order: 3
      }
    ];

    for (const themeData of themes) {
      await Theme.findOrCreate({
        where: { slug: themeData.slug },
        defaults: themeData
      });
    }

    console.log('Themes seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during sync and seed:', error);
    process.exit(1);
  }
}

syncAndSeed();
