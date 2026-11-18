import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { BrandId } from '@/constants/brands';

export interface Announcement {
  id: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  message: string;
}

const delivery: Announcement = {
  id: 'delivery',
  icon: 'bicycle-outline',
  title: 'Fast delivery, right to your doorstep',
  message: 'Cooked fresh to order, every time.',
};

export const ANNOUNCEMENTS: Record<BrandId, Announcement[]> = {
  pizza: [
    delivery,
    { id: 'pz-combo', icon: 'pricetags-outline', title: 'Mega Monday — 20% off Mega pizzas', message: 'Every Monday, all Mega-size pizzas are 20% off.' },
    { id: 'pz-new', icon: 'sparkles-outline', title: 'New: Spicy Suya Pizza', message: "Try our newest flavor, loaded with suya-spiced beef." },
  ],
  chicken: [
    delivery,
    { id: 'ck-family', icon: 'people-outline', title: 'Family Meal deals now available', message: 'Feed the whole family for less — ask about our combos.' },
    { id: 'ck-crispy', icon: 'flame-outline', title: 'Freshly fried, every 20 minutes', message: 'Never a stale piece — we fry in small batches all day.' },
  ],
  burger: [
    delivery,
    { id: 'bg-double', icon: 'pricetags-outline', title: 'Double Combo Tuesdays', message: 'Get a Double Combo at a special price every Tuesday.' },
    { id: 'bg-new', icon: 'sparkles-outline', title: 'New: Smoky BBQ Burger', message: 'Loaded with smoky BBQ sauce and crispy onions.' },
  ],
  snacks: [
    delivery,
    { id: 'sn-pops', icon: 'flame-outline', title: 'Chicken Pops — buy 2 get 1 free', message: 'This week only, on all Chicken Pops orders.' },
    { id: 'sn-fresh', icon: 'sparkles-outline', title: 'Crispy, fresh, made to order', message: 'Every snack is fried fresh after you order.' },
  ],
  salad: [
    delivery,
    { id: 'sl-fresh', icon: 'leaf-outline', title: 'Locally sourced, every morning', message: 'Our greens are sourced fresh from local farms daily.' },
    { id: 'sl-combo', icon: 'pricetags-outline', title: 'Salad + Juice combo, RWF 500 off', message: 'Pair any salad with a fresh juice and save.' },
  ],
  coffee: [
    delivery,
    { id: 'cf-happy', icon: 'cafe-outline', title: 'Happy Hour — 2pm to 4pm', message: '15% off all hot beverages, every weekday afternoon.' },
    { id: 'cf-new', icon: 'sparkles-outline', title: 'New: Iced Caramel Macchiato', message: 'Our newest cold brew creation just launched.' },
  ],
  drinks: [
    delivery,
    { id: 'dr-cold', icon: 'snow-outline', title: 'Beat the heat — smoothies from RWF 2,000', message: 'All fruit smoothies discounted this week.' },
    { id: 'dr-fresh', icon: 'sparkles-outline', title: 'Fresh juice, squeezed daily', message: 'No concentrate, ever — juiced fresh every morning.' },
  ],
};
