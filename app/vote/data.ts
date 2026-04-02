// Dummy data and constants for the vote page

export const VOTING_CLOSE_TIME = {
  hour: 13,
  minute: 0,
  second: 0,
}

export const STAR_RATINGS = [1, 2, 3, 4, 5] as const

export const MOCK_MENU_ITEMS = [
  {
    id: 1,
    name: 'Chicken Biryani',
    portion_quantity: 3,
    portion_unit: 'Nos',
    vote_count: 24,
  },
  {
    id: 2,
    name: 'Paneer Butter Masala',
    portion_quantity: 2,
    portion_unit: 'Servings',
    vote_count: 18,
  },
  {
    id: 3,
    name: 'Veg Fried Rice',
    portion_quantity: 1,
    portion_unit: 'Plate',
    vote_count: 12,
  },
]

export const MOCK_PREVIOUS_MENU = {
  id: 1,
  daily_menu_id: 1,
  food_item_id: 1,
  food_item_name: 'Chicken Biryani',
  menu_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
}

export const TOAST_MESSAGES = {
  ratingRequired: {
    title: 'Rating required',
    description: 'Please select a rating (1-5 stars)',
  },
  ratingSubmitted: {
    title: 'Rating submitted!',
    description: 'Thank you for your feedback',
  },
  ratingFailed: {
    title: 'Rating failed',
    description: 'Failed to submit rating',
  },
  voteSubmitted: {
    title: 'Vote submitted!',
    description: 'Your vote has been recorded.',
  },
  voteFailed: {
    title: 'Vote failed',
    description: 'Failed to submit vote',
  },
  selectFood: {
    title: 'Please select a food item',
    description: 'Choose an option from today\'s menu',
  },
  noMenu: {
    title: 'Error',
    description: 'No menu available',
  },
  votingClosed: {
    title: 'Voting Closed',
    description: 'Voting is closed. Voting closes at 1:00 PM.',
  },
  previousMenuError: {
    title: 'Error',
    description: 'Previous menu information not available',
  },
}
