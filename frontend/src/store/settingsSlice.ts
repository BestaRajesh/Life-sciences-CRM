import { createSlice } from '@reduxjs/toolkit';

interface SettingsState {
  darkMode: boolean;
}

const initialState: SettingsState = {
  darkMode: localStorage.getItem('darkMode') === 'true',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', String(state.darkMode));
    },
  },
});

export const { toggleDarkMode } = settingsSlice.actions;
export default settingsSlice.reducer;
