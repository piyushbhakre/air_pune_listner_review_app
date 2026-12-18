export interface LoginCredentials {
  email: string;
  password: string;
}

export type LoginErrors = Partial<Record<keyof LoginCredentials, string>>;

export interface LoginState {
  credentials: LoginCredentials;
  errors: LoginErrors;
  apiError: string;
  loading: boolean;
  successMessage: string;
}
