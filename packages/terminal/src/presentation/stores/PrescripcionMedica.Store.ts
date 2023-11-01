
import {configureStore} from '@reduxjs/toolkit';
import { despachoActions, terminalActions,utilitarioActions } from '@presentation/actions';

export const store =configureStore({
    reducer:{
        despacho: despachoActions.reducer,
        terminal: terminalActions.reducer,
        utilitario: utilitarioActions.reducer
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({serializableCheck: false,}),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
