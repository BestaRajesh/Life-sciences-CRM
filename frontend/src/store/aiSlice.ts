import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ExtractedEntities {
  doctor_name: string;
  hospital: string;
  specialty: string;
  products_discussed: string[];
  discussion_topics: string[];
  samples_distributed: string;
  feedback: string;
  follow_up_date: string;
  objections: string[];
}

interface AIState {
  extractedEntities: ExtractedEntities;
  sentiment: string;
  complianceAlerts: string[];
  recommendations: any;
  validationErrors: string[];
  reviewPanelOpen: boolean;
}

const initialEntities: ExtractedEntities = {
  doctor_name: '',
  hospital: '',
  specialty: '',
  products_discussed: [],
  discussion_topics: [],
  samples_distributed: '',
  feedback: '',
  follow_up_date: '',
  objections: [],
};

const initialState: AIState = {
  extractedEntities: initialEntities,
  sentiment: 'Neutral',
  complianceAlerts: [],
  recommendations: null,
  validationErrors: [],
  reviewPanelOpen: false,
};

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    setAIResults: (
      state,
      action: PayloadAction<{
        extracted_entities: Partial<ExtractedEntities>;
        sentiment: string;
        compliance_alerts: string[];
        recommendations: any;
        validation_errors: string[];
      } >
    ) => {
      state.extractedEntities = {
        ...initialEntities,
        ...action.payload.extracted_entities,
      };
      state.sentiment = action.payload.sentiment;
      state.complianceAlerts = action.payload.compliance_alerts;
      state.recommendations = action.payload.recommendations;
      state.validationErrors = action.payload.validation_errors;
      state.reviewPanelOpen = true; // Automatically open review side panel when extraction finishes
    },
    updateExtractedEntityField: (
      state,
      action: PayloadAction<{ field: keyof ExtractedEntities; value: any }>
    ) => {
      state.extractedEntities = {
        ...state.extractedEntities,
        [action.payload.field]: action.payload.value,
      };
    },
    setReviewPanelOpen: (state, action: PayloadAction<boolean>) => {
      state.reviewPanelOpen = action.payload;
    },
    clearAIResults: (state) => {
      state.extractedEntities = initialEntities;
      state.sentiment = 'Neutral';
      state.complianceAlerts = [];
      state.recommendations = null;
      state.validationErrors = [];
      state.reviewPanelOpen = false;
    },
  },
});

export const { setAIResults, updateExtractedEntityField, setReviewPanelOpen, clearAIResults } = aiSlice.actions;
export default aiSlice.reducer;
