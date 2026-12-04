import type { FoodItem, MealPlanPreset } from '../types/fitness';

export const FOOD_DATABASE: FoodItem[] = [
  // Proteins
  { id: 'food-chicken-breast', name: 'Grilled Chicken Breast', servingLabel: '150g cooked', calories: 248, protein: 46, carbs: 0, fat: 5.4, category: 'Protein' },
  { id: 'food-salmon', name: 'Atlantic Salmon Fillet', servingLabel: '150g cooked', calories: 309, protein: 34, carbs: 0, fat: 18, category: 'Protein' },
  { id: 'food-lean-beef', name: '93% Lean Ground Beef', servingLabel: '150g cooked', calories: 276, protein: 38, carbs: 0, fat: 13, category: 'Protein' },
  { id: 'food-sirloin-steak', name: 'Top Sirloin Steak', servingLabel: '170g cooked', calories: 315, protein: 48, carbs: 0, fat: 12, category: 'Protein' },
  { id: 'food-whole-eggs', name: 'Large Whole Eggs', servingLabel: '2 eggs', calories: 144, protein: 12.6, carbs: 0.8, fat: 9.6, category: 'Protein' },
  { id: 'food-egg-whites', name: 'Liquid Egg Whites', servingLabel: '150g', calories: 78, protein: 16.5, carbs: 1, fat: 0.3, category: 'Protein' },
  { id: 'food-turkey-breast', name: 'Roasted Turkey Breast', servingLabel: '150g', calories: 210, protein: 43, carbs: 0, fat: 3, category: 'Protein' },
  { id: 'food-tuna', name: 'Yellowfin Tuna (in water)', servingLabel: '1 can (140g)', calories: 160, protein: 36, carbs: 0, fat: 1.2, category: 'Protein' },
  { id: 'food-tofu', name: 'Extra-Firm Organic Tofu', servingLabel: '150g', calories: 145, protein: 17, carbs: 3.5, fat: 7.5, category: 'Protein' },
  { id: 'food-shrimp', name: 'Wild Gulf Shrimp', servingLabel: '150g cooked', calories: 149, protein: 34, carbs: 0.3, fat: 1.5, category: 'Protein' },

  // Dairy & Supplements
  { id: 'food-greek-yogurt', name: '0% Plain Greek Yogurt', servingLabel: '200g', calories: 118, protein: 20, carbs: 7.2, fat: 0.4, category: 'Dairy' },
  { id: 'food-cottage-cheese', name: 'Low-Fat Cottage Cheese (2%)', servingLabel: '200g', calories: 162, protein: 22, carbs: 7.2, fat: 4.5, category: 'Dairy' },
  { id: 'food-whey-isolate', name: 'Whey Protein Isolate', servingLabel: '1 scoop (32g)', calories: 120, protein: 27, carbs: 1.5, fat: 0.5, category: 'Supplements' },
  { id: 'food-casein-protein', name: 'Micellar Casein Shake', servingLabel: '1 scoop (34g)', calories: 130, protein: 25, carbs: 4, fat: 1, category: 'Supplements' },
  { id: 'food-fairlife-milk', name: 'Ultra-Filtered Skim Milk', servingLabel: '240ml (1 cup)', calories: 80, protein: 13, carbs: 6, fat: 0, category: 'Dairy' },

  // Carbs
  { id: 'food-rolled-oats', name: 'Rolled Oats (dry)', servingLabel: '80g', calories: 304, protein: 10.6, carbs: 54, fat: 5.2, category: 'Carbs' },
  { id: 'food-jasmine-rice', name: 'Steamed Jasmine Rice', servingLabel: '200g cooked', calories: 260, protein: 5.4, carbs: 57, fat: 0.6, category: 'Carbs' },
  { id: 'food-sweet-potato', name: 'Baked Sweet Potato', servingLabel: '200g', calories: 180, protein: 4, carbs: 41.4, fat: 0.3, category: 'Carbs' },
  { id: 'food-quinoa', name: 'Cooked Quinoa', servingLabel: '185g (1 cup)', calories: 222, protein: 8.1, carbs: 39.4, fat: 3.6, category: 'Carbs' },
  { id: 'food-sourdough', name: 'Artisan Sourdough Bread', servingLabel: '2 slices (90g)', calories: 230, protein: 9, carbs: 45, fat: 1.4, category: 'Carbs' },
  { id: 'food-whole-wheat-pasta', name: 'Whole Wheat Pasta', servingLabel: '180g cooked', calories: 224, protein: 9.6, carbs: 47, fat: 1, category: 'Carbs' },
  { id: 'food-rice-cakes', name: 'Plain Brown Rice Cakes', servingLabel: '3 cakes', calories: 105, protein: 2.1, carbs: 22, fat: 0.9, category: 'Carbs' },
  { id: 'food-black-beans', name: 'Cooked Black Beans', servingLabel: '170g (1 cup)', calories: 227, protein: 15.2, carbs: 40.8, fat: 0.9, category: 'Carbs' },

  // Produce
  { id: 'food-banana', name: 'Medium Banana', servingLabel: '1 banana (118g)', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, category: 'Produce' },
  { id: 'food-blueberries', name: 'Fresh Blueberries', servingLabel: '100g', calories: 57, protein: 0.7, carbs: 14.5, fat: 0.3, category: 'Produce' },
  { id: 'food-apple', name: 'Honeycrisp Apple', servingLabel: '1 medium (182g)', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, category: 'Produce' },
  { id: 'food-broccoli', name: 'Steamed Broccoli Florets', servingLabel: '150g', calories: 52, protein: 3.6, carbs: 10.8, fat: 0.6, category: 'Produce' },
  { id: 'food-spinach', name: 'Baby Spinach', servingLabel: '90g', calories: 21, protein: 2.6, carbs: 3.3, fat: 0.3, category: 'Produce' },
  { id: 'food-asparagus', name: 'Roasted Asparagus', servingLabel: '150g', calories: 33, protein: 3.6, carbs: 6.2, fat: 0.3, category: 'Produce' },

  // Fats
  { id: 'food-avocado', name: 'Hass Avocado', servingLabel: '1/2 medium (75g)', calories: 120, protein: 1.5, carbs: 6.4, fat: 11, category: 'Fats' },
  { id: 'food-peanut-butter', name: 'Natural Peanut Butter', servingLabel: '2 tbsp (32g)', calories: 190, protein: 8, carbs: 6, fat: 16, category: 'Fats' },
  { id: 'food-almonds', name: 'Raw Roasted Almonds', servingLabel: '30g (1 oz)', calories: 173, protein: 6.3, carbs: 6.1, fat: 15, category: 'Fats' },
  { id: 'food-olive-oil', name: 'Extra Virgin Olive Oil', servingLabel: '1 tbsp (14g)', calories: 119, protein: 0, carbs: 0, fat: 13.5, category: 'Fats' },
  { id: 'food-chia-seeds', name: 'Organic Chia Seeds', servingLabel: '2 tbsp (28g)', calories: 138, protein: 4.7, carbs: 12, fat: 8.7, category: 'Fats' },
];

export const MEAL_PLAN_PRESETS: MealPlanPreset[] = [
  {
    id: 'plan-muscle-gain',
    name: 'Lean Mass Surplus',
    goal: 'Muscle Gain',
    calories: 2950,
    protein: 205,
    carbs: 365,
    fat: 75,
    summary: 'Controlled +300 kcal surplus centered around peri-workout carbohydrates and high leucine protein feedings.',
    sampleMeals: {
      breakfast: ['Rolled Oats (80g) + Whey Protein Isolate + Banana + Chia Seeds'],
      lunch: ['Grilled Chicken Breast (225g) + Steamed Jasmine Rice (250g) + Steamed Broccoli + Olive Oil'],
      dinner: ['Top Sirloin Steak (170g) + Baked Sweet Potato (250g) + Roasted Asparagus + Avocado'],
      snacks: ['0% Plain Greek Yogurt + Blueberries + Natural Peanut Butter on Rice Cakes'],
    },
  },
  {
    id: 'plan-fat-loss',
    name: 'High-Protein Cut',
    goal: 'Fat Loss',
    calories: 2150,
    protein: 200,
    carbs: 195,
    fat: 62,
    summary: 'Moderate calorie deficit with elevated protein (2.2g/kg target) and high-volume produce to maintain satiety and strength.',
    sampleMeals: {
      breakfast: ['Liquid Egg Whites (200g) + 2 Whole Eggs + Baby Spinach + 1 slice Sourdough'],
      lunch: ['Grilled Chicken Breast (200g) + Cooked Quinoa (185g) + Broccoli Florets'],
      dinner: ['Atlantic Salmon Fillet (150g) + Roasted Asparagus + Baked Sweet Potato (150g)'],
      snacks: ['0% Plain Greek Yogurt (200g) + Fresh Blueberries + Whey Isolate post-training'],
    },
  },
  {
    id: 'plan-maintenance',
    name: 'Performance Maintenance',
    goal: 'Maintenance',
    calories: 2600,
    protein: 185,
    carbs: 300,
    fat: 72,
    summary: 'Isocaloric athlete fuel supporting heavy training sessions, body recomposition, and steady recovery.',
    sampleMeals: {
      breakfast: ['Rolled Oats (80g) + 0% Greek Yogurt + Fresh Blueberries + Almonds'],
      lunch: ['93% Lean Ground Beef (150g) + Steamed Jasmine Rice (200g) + Avocado + Spinach'],
      dinner: ['Roasted Turkey Breast (180g) + Whole Wheat Pasta (180g) + Steamed Broccoli'],
      snacks: ['Whey Protein Isolate + Medium Banana + Low-Fat Cottage Cheese'],
    },
  },
  {
    id: 'plan-general-fitness',
    name: 'Balanced Everyday Fuel',
    goal: 'General Fitness',
    calories: 2350,
    protein: 160,
    carbs: 265,
    fat: 72,
    summary: 'Sustainable whole-food structure prioritizing fiber, micronutrients, omega-3 fats, and balanced daily energy.',
    sampleMeals: {
      breakfast: ['2 Whole Eggs + Artisan Sourdough (2 slices) + Hass Avocado'],
      lunch: ['Grilled Chicken Breast (150g) + Cooked Black Beans + Quinoa + Spinach'],
      dinner: ['Atlantic Salmon Fillet (150g) + Sweet Potato + Roasted Asparagus'],
      snacks: ['Honeycrisp Apple + Natural Peanut Butter + Greek Yogurt'],
    },
  },
];
