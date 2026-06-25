import express from 'express';
import { MessMenu } from '../models/MessMenu.js';

const router = express.Router();

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Standard KGP-style default menus to seed if none exist
const getDefaultMenuForDay = (day) => {
  switch (day) {
    case 'Monday':
      return {
        breakfast: 'Aloo Paratha, Curd, Tea/Coffee',
        lunch: 'Rice, Roti, Dal Fry, Seasonal Veg, Salad',
        snacks: 'Samosa, Sweet Chutney, Tea',
        dinner: 'Roti, Rice, Egg Curry / Egg Bhurji, Dal, Kheer'
      };
    case 'Tuesday':
      return {
        breakfast: 'Luchi, Alur Dum, Banana, Tea/Coffee',
        lunch: 'Rice, Roti, Rajma, Jeera Aloo, Curd',
        snacks: 'Veg Cutlet, Ketchup, Tea',
        dinner: 'Roti, Rice, Chicken Kasa / Paneer Butter Masala, Dal Makhani'
      };
    case 'Wednesday':
      return {
        breakfast: 'Idli, Sambar, Coconut Chutney, Tea/Coffee',
        lunch: 'Rice, Roti, Chana Dal, Bhindi Bhujia, Papad',
        snacks: 'Poha, Sev, Tea',
        dinner: 'Veg Biryani, Raita, Gulab Jamun, Salad'
      };
    case 'Thursday':
      return {
        breakfast: 'Bread-Butter-Jam, Boiled Egg / Sprouts, Tea/Coffee',
        lunch: 'Rice, Roti, Moong Dal, Kadhi Pakora, Mix Veg',
        snacks: 'Onion Pakoda, Tea',
        dinner: 'Roti, Rice, Fish Curry / Kadai Paneer, Yellow Dal, Ice Cream'
      };
    case 'Friday':
      return {
        breakfast: 'Puri Sabji, Jalebi, Tea/Coffee',
        lunch: 'Rice, Roti, Masoor Dal, Aloo Gobi, Raita',
        snacks: 'Pav Bhaji, Tea',
        dinner: 'Roti, Rice, Egg Curry / Chilli Paneer, Dal Fry, Custard'
      };
    case 'Saturday':
      return {
        breakfast: 'Uttapam, Tomato Chutney, Tea/Coffee',
        lunch: 'Khichdi, Beguni, Papad, Aloo Dum, Pickle',
        snacks: 'Aloo Chop, Tea',
        dinner: 'Roti, Rice, Chicken Biryani / Matar Paneer, Salad, Sweet'
      };
    case 'Sunday':
      return {
        breakfast: 'Kachori, Sabji, Boiled Egg / Fruit, Tea/Coffee',
        lunch: 'Veg Pulao, Paneer Masala, Dal, Poori, Boondi Raita',
        snacks: 'Singara (Samosa), Tea',
        dinner: 'Special Veg/Non-Veg Combo: Butter Naan, Chicken Butter Masala / Shahi Paneer, Rasgulla'
      };
    default:
      return { breakfast: '', lunch: '', snacks: '', dinner: '' };
  }
};

// Fetch mess menu for a given hall
router.get('/', async (req, res) => {
  try {
    const { hallName } = req.query;
    if (!hallName) {
      return res.status(400).json({ error: 'hallName query parameter is required' });
    }

    // Find existing menus
    let menus = await MessMenu.find({ hallName });

    // Seed default menus if none exist for this hall
    if (menus.length === 0) {
      const seedPromises = DAYS_OF_WEEK.map(async (day) => {
        const defaults = getDefaultMenuForDay(day);
        const item = new MessMenu({
          hallName,
          day,
          ...defaults,
          updatedBy: 'System Seed'
        });
        return await item.save();
      });
      menus = await Promise.all(seedPromises);
    }

    // Sort menus by days of week
    const sortedMenus = DAYS_OF_WEEK.map(day => menus.find(m => m.day === day));

    res.json(sortedMenus);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mess menu' });
  }
});

// Update single day's menu for a hall
router.put('/update', async (req, res) => {
  try {
    const { hallName, day, breakfast, lunch, snacks, dinner, username } = req.body;

    if (!hallName || !day) {
      return res.status(400).json({ error: 'hallName and day are required fields' });
    }

    // Find and update or insert
    const updatedMenu = await MessMenu.findOneAndUpdate(
      { hallName, day },
      {
        breakfast: breakfast || '',
        lunch: lunch || '',
        snacks: snacks || '',
        dinner: dinner || '',
        updatedBy: username || 'User',
        lastUpdated: new Date()
      },
      { new: true, upsert: true }
    );

    res.json(updatedMenu);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update mess menu' });
  }
});

export default router;
