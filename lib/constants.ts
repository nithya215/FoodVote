export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
export const API_BASE = `${API_URL}/api`

// Voting windows
export const VOTING_CLOSE_HOUR = 13 // 1 PM
export const REQUEST_WINDOW_START = 13 // 1 PM
export const REQUEST_WINDOW_END = 15 // 3 PM
export const FEEDBACK_REMINDER_HOUR = 9 // 9 AM
