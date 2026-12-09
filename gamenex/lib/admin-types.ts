export type AdminFormState = {
  error?: string;
  ok?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialAdminState: AdminFormState = {};