import { initialState } from "@domain/models/terminal.model";
import { createSlice } from "@reduxjs/toolkit";

export const terminalActions = createSlice({
    name: "Terminal",
    initialState,
    reducers: {
        addTerminal: (state, action) => {
            return { ...state, ...action.payload };
        },
        resetTerminal: (state) => {
            return { ...state, ...initialState };
        },
    },
});

export const { addTerminal, resetTerminal } = terminalActions.actions;
