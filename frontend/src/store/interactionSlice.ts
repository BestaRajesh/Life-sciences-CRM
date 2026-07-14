import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { HCP } from './hcpSlice';

export interface Attachment {
  id: number;
  file_name: string;
  file_url: string;
  file_type: string;
  uploaded_at: string;
}

export interface Interaction {
  id: number;
  hcp_id: number;
  visit_date: string;
  visit_type: string;
  notes?: string;
  ai_summary?: string;
  sentiment?: string;
  follow_up_date?: string;
  created_by: string;
  created_at: string;
  hcp?: HCP;
  attachments?: Attachment[];
}

interface InteractionState {
  interactions: Interaction[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: InteractionState = {
  interactions: [],
  loading: false,
  submitting: false,
  error: null,
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setSubmitting: (state, action: PayloadAction<boolean>) => {
      state.submitting = action.payload;
    },
    setInteractions: (state, action: PayloadAction<Interaction[]>) => {
      state.interactions = action.payload;
      state.loading = false;
      state.error = null;
    },
    addInteraction: (state, action: PayloadAction<Interaction>) => {
      state.interactions.unshift(action.payload);
    },
    updateInteractionInState: (state, action: PayloadAction<Interaction>) => {
      const idx = state.interactions.findIndex(item => item.id === action.payload.id);
      if (idx !== -1) {
        state.interactions[idx] = action.payload;
      }
    },
    deleteInteractionFromState: (state, action: PayloadAction<number>) => {
      state.interactions = state.interactions.filter(item => item.id !== action.payload);
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
      state.submitting = false;
    },
  },
});

export const {
  setLoading,
  setSubmitting,
  setInteractions,
  addInteraction,
  updateInteractionInState,
  deleteInteractionFromState,
  setError
} = interactionSlice.actions;
export default interactionSlice.reducer;
