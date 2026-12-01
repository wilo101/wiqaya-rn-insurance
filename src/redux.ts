import {configureStore, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {State} from './logic';

// One slice holds the app state (null until loaded). Store functions compute the next State; the store replaces it through a dispatched action.
export function makeStore() {
  const slice = createSlice({
    name: 'wiqaya',
    initialState: null as State | null,
    reducers: {replace: (_s, a: PayloadAction<State>) => a.payload},
  });
  const store = configureStore({reducer: {data: slice.reducer}, middleware: g => g({serializableCheck: false, immutableCheck: false})});
  return {store, actions: slice.actions};
}
