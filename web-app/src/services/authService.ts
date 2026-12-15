import type {
  ApiMessageResponse,
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  ProfileResponse,
  SettingsResponse,
  SignupPayload,
  UpdateProfilePayload,
  UpdateProfileResponse,
  UpdateSettingsPayload,
  UpdateSettingsResponse,
  UserSettings,
} from '@/types'
import { apiClient } from './apiClient'
import { ENDPOINTS } from './endpoints'

function sanitizeUserSettings(raw: Partial<UserSettings> | undefined): UserSettings {
  return {
    strict_verification: Boolean(raw?.strict_verification ?? true),
    auto_save_history: Boolean(raw?.auto_save_history ?? true),
    notifications_enabled: Boolean(raw?.notifications_enabled ?? true),
    has_custom_api_key: Boolean(raw?.has_custom_api_key ?? false),
  }
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, payload)
  return {
    ...data,
    settings: data.settings ? sanitizeUserSettings(data.settings) : undefined,
  }
}

export async function signup(payload: SignupPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.SIGNUP, payload)
  return {
    ...data,
    settings: data.settings ? sanitizeUserSettings(data.settings) : undefined,
  }
}

export async function logout(): Promise<ApiMessageResponse> {
  const { data } = await apiClient.post<ApiMessageResponse>(ENDPOINTS.AUTH.LOGOUT)
  return data
}

export async function getProfile(): Promise<ProfileResponse> {
  const { data } = await apiClient.get<ProfileResponse>(ENDPOINTS.AUTH.PROFILE)
  return {
    ...data,
    profile: {
      ...data.profile,
      settings: sanitizeUserSettings(data.profile?.settings),
    },
  }
}

export async function updateProfile(
  payload: UpdateProfilePayload
): Promise<UpdateProfileResponse> {
  const { data } = await apiClient.put<UpdateProfileResponse>(
    ENDPOINTS.AUTH.PROFILE,
    payload
  )
  return {
    ...data,
    profile: {
      ...data.profile,
      settings: sanitizeUserSettings(data.profile?.settings),
    },
  }
}

export async function getSettings(): Promise<SettingsResponse> {
  const { data } = await apiClient.get<SettingsResponse>(ENDPOINTS.AUTH.SETTINGS)
  return {
    success: data.success,
    user_id: data.user_id,
    settings: sanitizeUserSettings(data.settings),
  }
}

export async function updateSettings(
  payload: UpdateSettingsPayload
): Promise<UpdateSettingsResponse> {
  const safePayload: UpdateSettingsPayload = {
    ...(payload.strict_verification !== undefined
      ? { strict_verification: payload.strict_verification }
      : {}),
    ...(payload.auto_save_history !== undefined
      ? { auto_save_history: payload.auto_save_history }
      : {}),
    ...(payload.notifications_enabled !== undefined
      ? { notifications_enabled: payload.notifications_enabled }
      : {}),
  }

  const { data } = await apiClient.put<UpdateSettingsResponse>(
    ENDPOINTS.AUTH.SETTINGS,
    safePayload
  )
  return {
    success: data.success,
    message: data.message,
    user_id: data.user_id,
    settings: sanitizeUserSettings(data.settings),
  }
}

export async function changePassword(
  payload: ChangePasswordPayload
): Promise<ApiMessageResponse> {
  const { data } = await apiClient.post<ApiMessageResponse>(
    ENDPOINTS.AUTH.CHANGE_PASSWORD,
    payload
  )
  return data
}
