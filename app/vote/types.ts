// Type definitions for the vote page

export interface MenuItem {
  id: number
  name: string
  portion_quantity: number
  portion_unit: string
  vote_count?: number
}

export interface Menu {
  id: number
  voting_open: boolean
  request_window_open: boolean
  menu?: {
    id: number
    food_items: MenuItem[]
  }
}

export interface Vote {
  id: number
  food_item_id: number
  food_item_name: string
}

export interface PreviousMenu {
  id: number
  daily_menu_id: number
  food_item_id: number
  food_item_name: string
  menu_date?: string
}

export interface RatingCheck {
  requires_rating: boolean
}
