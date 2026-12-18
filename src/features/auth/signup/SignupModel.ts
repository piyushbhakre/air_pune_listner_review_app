export interface SignupForm {
  name: string;
  email: string;
  number: string;
  password: string;
  confirmPassword: string;
}

export type SignupErrors = Partial<Record<keyof SignupForm, string>>;

export interface SignupState {
  form: SignupForm;
  errors: SignupErrors;
  apiError: string;
  loading: boolean;
  successMessage: string;
}
