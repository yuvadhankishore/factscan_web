export type UserRole = 'guest' | 'authenticated'

export interface UserSettings {
  strict_verification: boolean
  auto_save_history: boolean
  notifications_enabled: boolean
  has_custom_api_key?: boolean
}

export interface User {
  id: number
  fullname: string
  email: string
  language?: string
  accent_color?: string
  created_at?: string
}

export interface UserProfile extends User {
  settings: UserSettings
}

export interface AuthResponse {
  success: boolean
  message: string
  user?: User
  settings?: UserSettings
}

export interface LoginPayload {
  email: string
  password: string
}

export interface SignupPayload {
  fullname: string
  email: string
  password: string
  language?: string
  accent_color?: string
}

export interface ProfileResponse {
  success: boolean
  profile: UserProfile
}

export interface UpdateProfilePayload {
  fullname?: string
  email?: string
  language?: string
  accent_color?: string
  settings?: Partial<
    Pick<
      UserSettings,
      'strict_verification' | 'auto_save_history' | 'notifications_enabled'
    >
  >
}

export interface UpdateProfileResponse {
  success: boolean
  message: string
  profile: UserProfile
}

export interface SettingsResponse {
  success: boolean
  user_id: number
  settings: UserSettings
}

export interface UpdateSettingsPayload {
  strict_verification?: boolean
  auto_save_history?: boolean
  notifications_enabled?: boolean
}

export interface UpdateSettingsResponse {
  success: boolean
  message: string
  user_id: number
  settings: UserSettings
}

export interface ChangePasswordPayload {
  current_password: string
  new_password: string
}
