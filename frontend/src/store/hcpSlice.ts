import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface HCP {
  id: number;
  name: string;
  specialty: string;
  hospital: string;
  territory: string;
  created_at: string;
}

interface HCPState {
  hcps: HCP[];
  loading: boolean;
  error: string | null;
}

const initialState: HCPState = {
  hcps: [],
  loading: false,
  error: null,
};

const hcpSlice = createSlice({
  name: 'hcp',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setHCPs: (state, action: PayloadAction<HCP[]>) => {
      state.hcps = action.payload;
      state.loading = false;
      state.error = null;
    },
    addHCP: (state, action: PayloadAction<HCP>) => {
      state.hcps.push(action.payload);
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const { setLoading, setHCPs, addHCP, setError } = hcpSlice.actions;
export default hcpSlice.reducer;
