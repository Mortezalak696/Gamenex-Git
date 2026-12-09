export type GameCenterFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialGameCenterState: GameCenterFormState = {};